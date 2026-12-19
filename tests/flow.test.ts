import { afterAll, beforeAll, expect, test } from 'bun:test'

import { app } from '../src/worker/index'
import type { Env } from '../src/worker/env'
import { clearGoogleCaches } from '../src/worker/google'
import { PROFILE_ROLES, TEAM_SIZES } from '../src/shared/types'
import { asD1, FakeD1 } from './fake-d1'

const ORIGIN = 'https://crm.test'
const CLIENT_ID = 'client-123.apps.googleusercontent.com'

function base64url(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function parseCookies(response: Response): Record<string, string> {
  const raw = response.headers.getSetCookie?.() ?? [response.headers.get('set-cookie') ?? '']
  const out: Record<string, string> = {}
  for (const line of raw) {
    const first = line.split(';')[0]
    const index = first.indexOf('=')
    if (index > 0) out[first.slice(0, index).trim()] = first.slice(index + 1).trim()
  }
  return out
}

let fake: FakeD1
let env: Env
let privateKey: CryptoKey
let publicJwk: JsonWebKey
const originalFetch = globalThis.fetch

// Scripted OpenAI replies for the agent tests.
type OpenAiReply = { toolCalls?: { id: string; name: string; arguments: string }[]; content?: string | null }
let openAiQueue: OpenAiReply[] = []
const openAiRequests: { auth: string | null; body: Record<string, unknown> }[] = []

async function signIdToken(sub = 'google-user-1', email = 'maya@example.com', name = 'Maya Chen'): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const header = base64url(JSON.stringify({ alg: 'RS256', kid: 'test-key', typ: 'JWT' }))
  const payload = base64url(
    JSON.stringify({
      iss: 'https://accounts.google.com',
      aud: CLIENT_ID,
      sub,
      email,
      email_verified: true,
      name,
      picture: 'https://example.com/photo.png',
      iat: now,
      exp: now + 3600,
    }),
  )
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(`${header}.${payload}`))
  return `${header}.${payload}.${base64url(new Uint8Array(signature))}`
}

async function mockFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
  if (url === 'https://www.googleapis.com/oauth2/v3/certs') {
    return new Response(JSON.stringify({ keys: [publicJwk] }), { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'max-age=3600' } })
  }
  if (url === 'https://oauth2.googleapis.com/token') {
    const body = new URLSearchParams(String(init?.body ?? ''))
    if (body.get('code') !== 'auth-code-1' || body.get('client_secret') !== 'secret-xyz' || !body.get('code_verifier') || body.get('redirect_uri') !== `${ORIGIN}/auth/google/callback`) {
      return new Response(JSON.stringify({ error: 'invalid_grant' }), { status: 400, headers: { 'content-type': 'application/json' } })
    }
    return new Response(JSON.stringify({ id_token: await signIdToken(), token_type: 'Bearer', expires_in: 3600 }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }
  if (url === 'https://api.openai.com/v1/chat/completions') {
    const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
    openAiRequests.push({ auth: new Headers(init?.headers).get('authorization'), body })
    const reply = openAiQueue.shift()
    if (!reply) return new Response(JSON.stringify({ error: { message: 'No scripted reply' } }), { status: 500, headers: { 'content-type': 'application/json' } })
    const message = {
      role: 'assistant',
      content: reply.content ?? null,
      ...(reply.toolCalls?.length
        ? {
            tool_calls: reply.toolCalls.map((call) => ({
              id: call.id,
              type: 'function',
              function: { name: call.name, arguments: call.arguments },
            })),
          }
        : {}),
    }
    return new Response(JSON.stringify({ id: 'chatcmpl-test', object: 'chat.completion', choices: [{ index: 0, message, finish_reason: reply.toolCalls?.length ? 'tool_calls' : 'stop' }] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }
  return new Response('unexpected fetch ' + url, { status: 500 })
}

async function startSignIn(returnTo = '/app/contacts'): Promise<{ state: string; location: URL; cookie: string }> {
  const response = await app.request(`${ORIGIN}/auth/google/start?returnTo=${encodeURIComponent(returnTo)}`, {}, env)
  expect(response.status).toBe(302)
  const location = new URL(response.headers.get('location') ?? '')
  const state = location.searchParams.get('state') ?? ''
  const cookies = parseCookies(response)
  expect(cookies.kinship_oauth).toBe(state)
  return { state, location, cookie: `kinship_oauth=${state}` }
}

let sessionCookie = ''
let sessionToken = ''

beforeAll(async () => {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  )
  privateKey = pair.privateKey
  publicJwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'test-key', alg: 'RS256', use: 'sig' }
  fake = new FakeD1()
  env = {
    ASSETS: { fetch: async () => new Response('static asset') } as unknown as Fetcher,
    DB: asD1(fake),
    APP_ORIGIN: ORIGIN,
    GOOGLE_CLIENT_ID: CLIENT_ID,
    GOOGLE_CLIENT_SECRET: 'secret-xyz',
    OPENAI_API_KEY: 'sk-test',
  }
  clearGoogleCaches()
  globalThis.fetch = mockFetch as unknown as typeof fetch
})

afterAll(() => {
  globalThis.fetch = originalFetch
  fake.close()
})

test('auth status reports Google sign-in and the default AI model', async () => {
  const response = await app.request(`${ORIGIN}/api/auth/status`, {}, env)
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ mode: 'google', database: true, files: false, ai: true, model: 'gpt-6.3-astra' })
  const unauth = await app.request(`${ORIGIN}/api/me`, {}, env)
  expect(unauth.status).toBe(401)
})

test('OAuth start builds a PKCE Google redirect', async () => {
  const { location } = await startSignIn('/app/contacts')
  expect(location.origin + location.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth')
  expect(location.searchParams.get('client_id')).toBe(CLIENT_ID)
  expect(location.searchParams.get('redirect_uri')).toBe(`${ORIGIN}/auth/google/callback`)
  expect(location.searchParams.get('response_type')).toBe('code')
  expect(location.searchParams.get('scope')).toBe('openid email profile')
  expect(location.searchParams.get('code_challenge_method')).toBe('S256')
  expect(location.searchParams.get('code_challenge')).toBeTruthy()
})

test('OAuth callback rejects a mismatched state cookie', async () => {
  const { state } = await startSignIn()
  const response = await app.request(`${ORIGIN}/auth/google/callback?code=auth-code-1&state=${state}`, { headers: { cookie: 'kinship_oauth=wrong' } }, env)
  expect(response.status).toBe(303)
  expect(response.headers.get('location')).toBe(`${ORIGIN}/app?authError=failed`)
})

test('OAuth callback creates the session, stores the user and cannot be replayed', async () => {
  const { state, cookie } = await startSignIn('/app/contacts')
  const response = await app.request(`${ORIGIN}/auth/google/callback?code=auth-code-1&state=${state}`, { headers: { cookie } }, env)
  expect(response.status).toBe(303)
  expect(response.headers.get('location')).toBe(`${ORIGIN}/app/contacts`)
  const cookies = parseCookies(response)
  sessionToken = cookies.kinship_session
  expect(sessionToken).toBeTruthy()
  sessionCookie = `kinship_session=${sessionToken}`
  const setCookieHeader = (response.headers.getSetCookie?.() ?? [response.headers.get('set-cookie') ?? '']).join(';')
  expect(setCookieHeader).toContain('HttpOnly')
  expect(setCookieHeader).toContain('SameSite=Lax')
  expect(setCookieHeader).toContain('Secure')
  // Replaying the same state and code fails because the state was consumed.
  const replay = await app.request(`${ORIGIN}/auth/google/callback?code=auth-code-1&state=${state}`, { headers: { cookie } }, env)
  expect(replay.headers.get('location')).toBe(`${ORIGIN}/app?authError=failed`)
})

test('new user must complete onboarding before reaching workspace routes', async () => {
  const meResponse = await app.request(`${ORIGIN}/api/me`, { headers: { cookie: sessionCookie } }, env)
  expect(meResponse.status).toBe(200)
  const me = (await meResponse.json()) as Record<string, any>
  expect(me.user).toMatchObject({ sub: 'google-user-1', email: 'maya@example.com', name: 'Maya Chen', onboarded: false })
  expect(me.workspace).toBeNull()
  expect(me.capabilities).toEqual({ database: true, files: false, auth: 'google', ai: true, aiModel: 'gpt-6.3-astra' })

  for (const path of ['/api/overview', '/api/contacts', '/api/deals', '/api/agent/messages']) {
    const blocked = await app.request(`${ORIGIN}${path}`, { headers: { cookie: sessionCookie } }, env)
    expect(blocked.status).toBe(409)
    expect(await blocked.json()).toMatchObject({ error: 'onboarding_required' })
  }

  // Profile save needs a same-origin request and valid fields.
  const noOrigin = await app.request(`${ORIGIN}/api/profile`, { method: 'PATCH', headers: { cookie: sessionCookie, 'content-type': 'application/json' }, body: JSON.stringify({}) }, env)
  expect(noOrigin.status).toBe(403)
  const invalid = await app.request(
    `${ORIGIN}/api/profile`,
    { method: 'PATCH', headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Maya Chen', company: 'Northwind', role: 'Not a role', companySize: TEAM_SIZES[1] }) },
    env,
  )
  expect(invalid.status).toBe(400)

  const save = await app.request(
    `${ORIGIN}/api/profile`,
    {
      method: 'PATCH',
      headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Maya Chen', company: 'Northwind Traders', role: PROFILE_ROLES[1], companySize: TEAM_SIZES[1], goal: 'Follow up faster' }),
    },
    env,
  )
  expect(save.status).toBe(200)
  const saved = (await save.json()) as Record<string, any>
  expect(saved.user).toMatchObject({ onboarded: true, company: 'Northwind Traders', role: PROFILE_ROLES[1], companySize: TEAM_SIZES[1], goal: 'Follow up faster' })
  expect(saved.workspace.name).toBe('Northwind Traders')
  expect(typeof saved.workspace.seededAt).toBe('number')

  const meAgain = (await (await app.request(`${ORIGIN}/api/me`, { headers: { cookie: sessionCookie } }, env)).json()) as Record<string, any>
  expect(meAgain.user.onboarded).toBe(true)
  expect(meAgain.workspace.name).toBe('Northwind Traders')

  const overview = await app.request(`${ORIGIN}/api/overview`, { headers: { cookie: sessionCookie } }, env)
  expect(overview.status).toBe(200)
  const overviewBody = (await overview.json()) as Record<string, any>
  expect(overviewBody.kpis.openDeals).toBeGreaterThan(0)
  expect(overviewBody.recentActivity.length).toBeGreaterThan(0)
})

test('AI agent runs a tool call, makes the requested change and stores the chat', async () => {
  const before = await app.request(`${ORIGIN}/api/agent/messages`, { headers: { cookie: sessionCookie } }, env)
  expect(await before.json()).toMatchObject({ items: [], configured: true, model: 'gpt-6.3-astra' })

  openAiQueue = [
    { toolCalls: [{ id: 'call_1', name: 'create_task', arguments: JSON.stringify({ title: 'Follow up with Maya Chen', dueDate: '2026-12-20' }) }] },
    { content: 'Done. I created the task "Follow up with Maya Chen" for 20 December.' },
  ]
  const post = await app.request(
    `${ORIGIN}/api/agent/messages`,
    { method: 'POST', headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ message: 'Create a task to follow up with Maya Chen on 2026-12-20' }) },
    env,
  )
  expect(post.status).toBe(201)
  const result = (await post.json()) as { userMessage: any; assistantMessage: any }
  expect(result.userMessage).toMatchObject({ role: 'user', content: 'Create a task to follow up with Maya Chen on 2026-12-20' })
  expect(result.assistantMessage.role).toBe('assistant')
  expect(result.assistantMessage.actions).toEqual(['Created task: Follow up with Maya Chen'])
  expect(result.assistantMessage.content).toContain('created the task')

  // Check the request sent to OpenAI.
  expect(openAiRequests.length).toBe(2)
  expect(openAiRequests[0].auth).toBe('Bearer sk-test')
  expect(openAiRequests[0].body).toMatchObject({ model: 'gpt-6.3-astra', store: false, tool_choice: 'auto', reasoning_effort: 'low', max_completion_tokens: 2000 })
  expect(Array.isArray(openAiRequests[0].body.tools)).toBe(true)
  const secondMessages = openAiRequests[1].body.messages as { role: string; content?: string }[]
  const toolMessage = secondMessages.find((m) => m.role === 'tool')
  expect(toolMessage?.content).toContain('Follow up with Maya Chen')

  const tasks = (await (await app.request(`${ORIGIN}/api/tasks`, { headers: { cookie: sessionCookie } }, env)).json()) as { items: any[] }
  expect(tasks.items.some((t) => t.title === 'Follow up with Maya Chen' && t.dueAt)).toBe(true)
})

test('AI agent moves a deal stage and can add a note', async () => {
  const deals = (await (await app.request(`${ORIGIN}/api/deals`, { headers: { cookie: sessionCookie } }, env)).json()) as { items: any[] }
  const deal = deals.items.find((d) => d.stage !== 'won' && d.stage !== 'lost')
  expect(deal).toBeTruthy()
  openAiQueue = [
    { toolCalls: [{ id: 'call_2', name: 'update_deal_stage', arguments: JSON.stringify({ dealId: deal.id, stage: 'won' }) }] },
    { content: 'Moved it to Won.' },
  ]
  const post = await app.request(
    `${ORIGIN}/api/agent/messages`,
    { method: 'POST', headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ message: `Mark ${deal.title} as won` }) },
    env,
  )
  expect(post.status).toBe(201)
  const body = (await post.json()) as { assistantMessage: any }
  expect(body.assistantMessage.actions?.[0]).toContain(`Moved "${deal.title}" to Won`)
  const after = (await (await app.request(`${ORIGIN}/api/deals`, { headers: { cookie: sessionCookie } }, env)).json()) as { items: any[] }
  expect(after.items.find((d) => d.id === deal.id)?.stage).toBe('won')

  openAiQueue = [
    { toolCalls: [{ id: 'call_3', name: 'add_note', arguments: JSON.stringify({ body: 'Buyer confirmed budget.', dealId: deal.id }) }] },
    { content: 'Note added to the deal.' },
  ]
  const notePost = await app.request(
    `${ORIGIN}/api/agent/messages`,
    { method: 'POST', headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ message: 'Add a note that the buyer confirmed budget' }) },
    env,
  )
  expect(notePost.status).toBe(201)
  expect(((await notePost.json()) as { assistantMessage: any }).assistantMessage.actions).toEqual(['Added note'])

  const history = (await (await app.request(`${ORIGIN}/api/agent/messages`, { headers: { cookie: sessionCookie } }, env)).json()) as { items: any[] }
  expect(history.items.length).toBe(6)
  expect(history.items.map((m) => m.role)).toEqual(['user', 'assistant', 'user', 'assistant', 'user', 'assistant'])

  // Cross-origin agent calls are refused.
  const foreign = await app.request(
    `${ORIGIN}/api/agent/messages`,
    { method: 'POST', headers: { cookie: sessionCookie, origin: 'https://evil.example', 'content-type': 'application/json' }, body: JSON.stringify({ message: 'hi' }) },
    env,
  )
  expect(foreign.status).toBe(403)

  const cleared = await app.request(`${ORIGIN}/api/agent/messages`, { method: 'DELETE', headers: { cookie: sessionCookie, origin: ORIGIN } }, env)
  expect(cleared.status).toBe(200)
  const empty = (await (await app.request(`${ORIGIN}/api/agent/messages`, { headers: { cookie: sessionCookie } }, env)).json()) as { items: any[] }
  expect(empty.items).toEqual([])
})

test('agent tool failures are reported back to the model without changing data', async () => {
  openAiQueue = [
    { toolCalls: [{ id: 'call_bad', name: 'update_deal_stage', arguments: JSON.stringify({ dealId: 'missing-id', stage: 'won' }) }] },
    { content: 'I could not find that deal.' },
  ]
  const post = await app.request(
    `${ORIGIN}/api/agent/messages`,
    { method: 'POST', headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ message: 'Mark missing-id as won' }) },
    env,
  )
  expect(post.status).toBe(201)
  const body = (await post.json()) as { assistantMessage: any }
  expect(body.assistantMessage.content).toBe('I could not find that deal.')
  expect(body.assistantMessage.actions).toBeUndefined()
  const toolMsg = (openAiRequests[openAiRequests.length - 1].body.messages as { role: string; content?: string }[]).find((m) => m.role === 'tool')
  expect(toolMsg?.content).toContain('That deal does not exist')
})

test('agent rate limits survive clearing the chat', async () => {
  for (let i = 0; i < 20; i++) {
    await fake.prepare(`INSERT INTO agent_usage (id, owner_sub, created_at) VALUES (?, ?, ?)`).bind(`usage-${i}`, 'google-user-1', Date.now() - 1000).run()
  }
  const limited = await app.request(
    `${ORIGIN}/api/agent/messages`,
    { method: 'POST', headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ message: 'One more question' }) },
    env,
  )
  expect(limited.status).toBe(429)
  expect(await limited.json()).toMatchObject({ error: 'rate_limited' })
  await app.request(`${ORIGIN}/api/agent/messages`, { method: 'DELETE', headers: { cookie: sessionCookie, origin: ORIGIN } }, env)
  const stillLimited = await app.request(
    `${ORIGIN}/api/agent/messages`,
    { method: 'POST', headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ message: 'After clearing' }) },
    env,
  )
  expect(stillLimited.status).toBe(429)
  expect(openAiRequests.length).toBeGreaterThan(0)
  // Remove the synthetic usage rows so later tests for this user are not rate limited.
  await fake.prepare(`DELETE FROM agent_usage WHERE id LIKE 'usage-%'`).run()
})

test('a second Google account starts with an empty workspace and cannot see the first user data', async () => {
  // First user data exists.
  const firstDeals = (await (await app.request(`${ORIGIN}/api/deals`, { headers: { cookie: sessionCookie } }, env)).json()) as { items: any[] }
  expect(firstDeals.items.length).toBeGreaterThan(0)

  const originalFetch = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    if (url === 'https://oauth2.googleapis.com/token') {
      return new Response(JSON.stringify({ id_token: await signIdToken('google-user-2', 'liam@example.com', 'Liam Novak') }), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    return originalFetch(input, init)
  }) as typeof fetch
  try {
    const { state, cookie } = await startSignIn('/app')
    const callback = await app.request(`${ORIGIN}/auth/google/callback?code=auth-code-1&state=${state}`, { headers: { cookie } }, env)
    expect(callback.headers.get('location')).toBe(`${ORIGIN}/app`)
    const secondCookie = `kinship_session=${parseCookies(callback).kinship_session}`
    const me2 = (await (await app.request(`${ORIGIN}/api/me`, { headers: { cookie: secondCookie } }, env)).json()) as Record<string, any>
    expect(me2.user).toMatchObject({ sub: 'google-user-2', name: 'Liam Novak', onboarded: false })
    expect(me2.workspace).toBeNull()
    // Saving their own profile gives them their own seeded workspace with none of user 1's changes.
    const save = await app.request(
      `${ORIGIN}/api/profile`,
      {
        method: 'PATCH',
        headers: { cookie: secondCookie, origin: ORIGIN, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Liam Novak', company: 'Vertex Labs', role: PROFILE_ROLES[0], companySize: TEAM_SIZES[0] }),
      },
      env,
    )
    expect(save.status).toBe(200)
    const deals2 = (await (await app.request(`${ORIGIN}/api/deals`, { headers: { cookie: secondCookie } }, env)).json()) as { items: any[] }
    expect(deals2.items.length).toBeGreaterThan(0)
    expect(deals2.items.some((d) => d.id === firstDeals.items[0].id)).toBe(false)
    expect(deals2.items.some((d) => d.title === 'Follow up with Maya Chen')).toBe(false)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('sign out deletes the session and clears the cookie', async () => {
  const foreign = await app.request(`${ORIGIN}/auth/google/signout`, { method: 'POST', headers: { cookie: sessionCookie, origin: 'https://evil.example' } }, env)
  expect(foreign.status).toBe(403)
  const response = await app.request(`${ORIGIN}/auth/google/signout`, {
    method: 'POST',
    headers: { cookie: sessionCookie, origin: ORIGIN, 'content-type': 'application/x-www-form-urlencoded' },
    body: 'returnTo=%2F',
  }, env)
  expect(response.status).toBe(303)
  expect(response.headers.get('location')).toBe(`${ORIGIN}/`)
  expect(parseCookies(response).kinship_session).toBe('')
  const me = await app.request(`${ORIGIN}/api/me`, { headers: { cookie: sessionCookie } }, env)
  expect(me.status).toBe(401)
})

test('agent returns a clear error when no OpenAI key is configured', async () => {
  const { state, cookie } = await startSignIn('/app')
  const callbackResponse = await app.request(`${ORIGIN}/auth/google/callback?code=auth-code-1&state=${state}`, { headers: { cookie } }, env)
  const cookieHeader = `kinship_session=${parseCookies(callbackResponse).kinship_session}`
  env = { ...env, OPENAI_API_KEY: undefined }
  try {
    const status = await app.request(`${ORIGIN}/api/auth/status`, {}, env)
    expect(await status.json()).toMatchObject({ ai: false, model: null })
    const post = await app.request(
      `${ORIGIN}/api/agent/messages`,
      { method: 'POST', headers: { cookie: cookieHeader, origin: ORIGIN, 'content-type': 'application/json' }, body: JSON.stringify({ message: 'Hello' }) },
      env,
    )
    expect(post.status).toBe(503)
    expect(await post.json()).toMatchObject({ error: 'ai_not_configured' })
  } finally {
    env = { ...env, OPENAI_API_KEY: 'sk-test' }
  }
})
