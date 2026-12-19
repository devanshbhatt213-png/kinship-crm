import { Hono } from 'hono'

import { authMode, privateJson } from '../auth'
import type { AppContext, Env } from '../env'
import { aiConfigured, aiModel } from '../agent'
import type { Me } from '../../shared/types'
import { defaultWorkspaceName, ensureUser, ensureWorkspace, getUser, profileFromUser, validateProfile, type UserRecord } from '../users'

async function buildMe(env: Env, request: Request, db: D1Database, profile: UserRecord): Promise<Me> {
  const workspace = profile.onboardedAt ? await ensureWorkspace(db, profile.sub, defaultWorkspaceName(profile)) : null
  const ai = aiConfigured(env)
  return {
    user: profileFromUser(profile),
    workspace: workspace ? { name: workspace.name, seededAt: workspace.seededAt } : null,
    capabilities: {
      database: true,
      files: Boolean(env.FILES),
      auth: authMode(env, request) === 'google' ? 'google' : 'development',
      ai,
      aiModel: ai ? aiModel(env) : null,
    },
  }
}

export const profile = new Hono<AppContext>()

profile.get('/me', async (c) => {
  const db = c.get('db')
  const user = c.get('user')
  const record = (await getUser(db, user.sub)) ?? (await ensureUser(db, user))
  return privateJson(c, await buildMe(c.env, c.req.raw, db, record))
})

profile.patch('/profile', async (c) => {
  const db = c.get('db')
  const user = c.get('user')
  let input: unknown
  try {
    input = await c.req.json()
  } catch {
    return c.json({ error: 'Send a JSON body.' }, 400)
  }
  const result = validateProfile(input)
  if (!result.ok) return c.json({ error: result.error }, 400)
  await ensureUser(db, user)
  const value = result.value
  const t = Date.now()
  await db
    .prepare(
      `UPDATE users SET name = ?, company = ?, role = ?, company_size = ?, goal = ?, updated_at = ?, onboarded_at = COALESCE(onboarded_at, ?)
       WHERE sub = ?`,
    )
    .bind(value.name, value.company, value.role, value.companySize, value.goal, t, t, user.sub)
    .run()
  const record = (await getUser(db, user.sub)) ?? (await ensureUser(db, user))
  return privateJson(c, await buildMe(c.env, c.req.raw, db, record))
})
