import { Hono } from 'hono'

import { AgentError, MAX_HISTORY, aiConfigured, aiModel, runKinshipAgent } from '../agent'
import { privateJson } from '../auth'
import { id, now } from '../db'
import type { AppContext } from '../env'
import type { AgentMessage } from '../../shared/types'

const HOUR = 3_600_000
const DAY = 86_400_000
const HOURLY_LIMIT = 20
// The Groq free plan allows 100 requests a day per model for the whole
// organisation, and one message can use more than one request.
const DAILY_LIMIT = 40
const MAX_MESSAGE = 4000

type Row = Record<string, unknown>

function mapMessage(row: Row): AgentMessage {
  let actions: string[] | undefined
  if (typeof row.actions === 'string' && row.actions) {
    try {
      const parsed = JSON.parse(row.actions)
      if (Array.isArray(parsed)) actions = parsed.filter((item): item is string => typeof item === 'string')
    } catch {
      /* ignore malformed actions */
    }
  }
  return {
    id: String(row.id),
    role: row.role === 'assistant' ? 'assistant' : 'user',
    content: String(row.content ?? ''),
    ...(actions && actions.length ? { actions } : {}),
    createdAt: Number(row.created_at ?? 0),
  }
}

export const agent = new Hono<AppContext>()

agent.get('/messages', async (c) => {
  const db = c.get('db')
  const result = await db
    .prepare(
      `SELECT * FROM (
         SELECT rowid AS seq, * FROM agent_messages WHERE owner_sub = ? ORDER BY rowid DESC LIMIT 100
       ) ORDER BY seq ASC`,
    )
    .bind(c.get('user').sub)
    .all()
  const configured = aiConfigured(c.env)
  return privateJson(c, {
    items: (result.results as Row[]).map(mapMessage),
    configured,
    model: configured ? aiModel(c.env) : null,
  })
})

agent.post('/messages', async (c) => {
  const db = c.get('db')
  const owner = c.get('user').sub

  let input: { message?: unknown }
  try {
    input = await c.req.json<{ message?: unknown }>()
  } catch {
    return c.json({ error: 'Send a JSON body.' }, 400)
  }
  const message = typeof input.message === 'string' ? input.message.trim() : ''
  if (!message) return c.json({ error: 'Write a message first.' }, 400)
  if (message.length > MAX_MESSAGE) return c.json({ error: `Messages can be up to ${MAX_MESSAGE} characters.` }, 400)

  const configured = aiConfigured(c.env)
  if (!configured) {
    return c.json({ error: 'ai_not_configured', message: 'The AI agent is not connected yet. Add an AI API key on the server to turn it on.' }, 503)
  }

  const t = now()
  const counts = await db
    .prepare(
      `SELECT
         SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS hour_count,
         SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS day_count
       FROM agent_usage WHERE owner_sub = ?`,
    )
    .bind(t - HOUR, t - DAY, owner)
    .first<{ hour_count: number | null; day_count: number | null }>()
  if (Number(counts?.hour_count ?? 0) >= HOURLY_LIMIT) {
    return c.json({ error: 'rate_limited', message: `You reached the limit of ${HOURLY_LIMIT} AI messages per hour. Try again later.` }, 429)
  }
  if (Number(counts?.day_count ?? 0) >= DAILY_LIMIT) {
    return c.json({ error: 'rate_limited', message: `You reached the limit of ${DAILY_LIMIT} AI messages per day. Try again tomorrow.` }, 429)
  }

  const historyRows = await db
    .prepare(
      `SELECT * FROM (
         SELECT role, content, created_at, rowid AS rid FROM agent_messages WHERE owner_sub = ? ORDER BY rowid DESC LIMIT ?
       ) ORDER BY rid ASC`,
    )
    .bind(owner, MAX_HISTORY)
    .all()
  const history = (historyRows.results as Row[])
    .filter((row) => row.role === 'user' || row.role === 'assistant')
    .map((row) => ({ role: row.role as 'user' | 'assistant', content: String(row.content ?? '') }))

  let reply: { content: string; actions: string[] }
  try {
    reply = await runKinshipAgent({
      env: c.env,
      db,
      owner,
      profile: c.get('profile'),
      history,
      message,
    })
  } catch (error) {
    if (error instanceof AgentError) {
      return c.json({ error: error.code, message: error.message }, error.status as never)
    }
    console.error('Agent failed', error)
    return c.json({ error: 'ai_failed', message: 'The AI agent could not answer. Try again in a moment.' }, 502)
  }

  const userMessage: AgentMessage = { id: id(), role: 'user', content: message, createdAt: now() }
  const assistantMessage: AgentMessage = {
    id: id(),
    role: 'assistant',
    content: reply.content,
    ...(reply.actions.length ? { actions: reply.actions } : {}),
    createdAt: now() + 1,
  }
  await db.batch([
    db
      .prepare(`INSERT INTO agent_messages (id, owner_sub, role, content, actions, created_at) VALUES (?, ?, 'user', ?, NULL, ?)`)
      .bind(userMessage.id, owner, userMessage.content, userMessage.createdAt),
    db
      .prepare(`INSERT INTO agent_messages (id, owner_sub, role, content, actions, created_at) VALUES (?, ?, 'assistant', ?, ?, ?)`)
      .bind(
        assistantMessage.id,
        owner,
        assistantMessage.content,
        assistantMessage.actions ? JSON.stringify(assistantMessage.actions) : null,
        assistantMessage.createdAt,
      ),
    // Usage lives outside the chat history so clearing the chat does not reset the limits.
    db.prepare(`INSERT INTO agent_usage (id, owner_sub, created_at) VALUES (?, ?, ?)`).bind(id(), owner, userMessage.createdAt),
    db.prepare(`DELETE FROM agent_usage WHERE owner_sub = ? AND created_at < ?`).bind(owner, userMessage.createdAt - 2 * DAY),
  ])
  return privateJson(c, { userMessage, assistantMessage }, 201)
})

agent.delete('/messages', async (c) => {
  await c.get('db').prepare(`DELETE FROM agent_messages WHERE owner_sub = ?`).bind(c.get('user').sub).run()
  return privateJson(c, { ok: true })
})
