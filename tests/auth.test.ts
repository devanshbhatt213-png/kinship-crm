import { beforeAll, expect, test } from 'bun:test'

import { appOrigin, authMode, currentUser, DEV_USER, normalizeOrigin, requireUser, safeReturnTo, sameOriginRequest } from '../src/worker/auth'
import type { AppContext, Env } from '../src/worker/env'
import { clearGoogleCaches, verifyGoogleIdToken } from '../src/worker/google'
import { Hono } from 'hono'

const local = new Request('http://localhost:5173/')
const prod = new Request('https://crm.example.test/')
const googleEnv = { GOOGLE_CLIENT_ID: 'client-123.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'secret-xyz' }

function base64url(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

let privateKey: CryptoKey
let publicJwk: JsonWebKey

beforeAll(async () => {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  )
  privateKey = pair.privateKey
  publicJwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'test-key', alg: 'RS256', use: 'sig' }
})

async function signIdToken(overrides: Record<string, unknown> = {}, header: Record<string, unknown> = {}): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const headerPart = base64url(JSON.stringify({ alg: 'RS256', kid: 'test-key', typ: 'JWT', ...header }))
  const payloadPart = base64url(
    JSON.stringify({
      iss: 'https://accounts.google.com',
      aud: googleEnv.GOOGLE_CLIENT_ID,
      sub: 'google-user-1',
      email: 'Maya@Example.com',
      email_verified: true,
      name: 'Maya Chen',
      picture: 'https://example.com/maya.png',
      iat: now,
      exp: now + 3600,
      ...overrides,
    }),
  )
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(`${headerPart}.${payloadPart}`))
  return `${headerPart}.${payloadPart}.${base64url(new Uint8Array(signature))}`
}

const jwksFetch = async () =>
  new Response(JSON.stringify({ keys: [publicJwk] }), { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' } })

test('sign-in mode: Google when both credentials exist, local development only on loopback without them', async () => {
  expect(authMode({}, local)).toBe('development')
  expect(await currentUser({} as Env, local)).toBe(DEV_USER)
  expect(authMode({}, prod)).toBe('off')
  expect(authMode(googleEnv, local)).toBe('google')
  expect(authMode(googleEnv, prod)).toBe('google')
  // Half-configured Google is treated as off, never as a dev user on a deployed site.
  expect(authMode({ GOOGLE_CLIENT_ID: 'only-id' }, local)).toBe('off')
  expect(authMode({ GOOGLE_CLIENT_SECRET: 'only-secret' }, prod)).toBe('off')
  expect(await currentUser({} as Env, prod)).toBeNull()
  expect(await currentUser({ ...googleEnv } as Env, prod)).toBeNull()
})

test('app origin prefers PUBLIC_ORIGIN, then APP_ORIGIN, then loopback in development', () => {
  expect(normalizeOrigin('https://crm.example.test/')).toBe('https://crm.example.test')
  expect(normalizeOrigin('not a url')).toBeNull()
  expect(appOrigin({ ...googleEnv, PUBLIC_ORIGIN: 'https://public.example.test/', APP_ORIGIN: 'https://canonical.example.test' }, prod)).toBe('https://public.example.test')
  expect(appOrigin({ ...googleEnv, APP_ORIGIN: 'https://canonical.example.test/' }, prod)).toBe('https://canonical.example.test')
  expect(appOrigin({}, local)).toBe('http://localhost:5173')
  expect(appOrigin({}, prod)).toBeNull()
})

test('return paths stay on the same site', () => {
  expect(safeReturnTo('/app/contacts?id=1')).toBe('/app/contacts?id=1')
  expect(safeReturnTo('//evil.example')).toBe('/app')
  expect(safeReturnTo('https://evil.example/app')).toBe('/app')
  expect(safeReturnTo('/\\evil.example')).toBe('/app')
  expect(safeReturnTo('/app\r\nSet-Cookie: x=1')).toBe('/app')
  expect(safeReturnTo(null)).toBe('/app')
  expect(safeReturnTo('', '/')).toBe('/')
  expect(safeReturnTo('/' + 'a'.repeat(600))).toBe('/app')
})

test('same-origin check accepts the canonical origin and the request origin only', () => {
  const post = (origin?: string, url = 'https://crm.example.test/api/profile') =>
    new Request(url, { method: 'POST', headers: origin === undefined ? {} : { Origin: origin } })
  expect(sameOriginRequest(post('https://crm.example.test'), 'https://crm.example.test')).toBe(true)
  expect(sameOriginRequest(post('https://preview.example.test', 'https://preview.example.test/api/profile'), 'https://crm.example.test')).toBe(true)
  expect(sameOriginRequest(post('https://evil.example'), 'https://crm.example.test')).toBe(false)
  expect(sameOriginRequest(post('null'), 'https://crm.example.test')).toBe(false)
  expect(sameOriginRequest(post(undefined), 'https://crm.example.test')).toBe(false)
})

test('private routes refuse anonymous and foreign-origin requests without caching them', async () => {
  const app = new Hono<AppContext>()
  app.use('*', requireUser)
  app.all('*', (c) => c.json({ user: c.get('user').sub }))
  const anonymous = await app.request('https://app.example.test/private', {}, { ...googleEnv } as Env)
  expect(anonymous.status).toBe(401)
  expect(anonymous.headers.get('Cache-Control')).toBe('private, no-store')
  for (const origin of ['https://foreign.example', '']) {
    const response = await app.request('http://localhost:5173/private', { method: 'POST', headers: { Origin: origin } }, {} as Env)
    expect(response.status).toBe(403)
  }
  const own = await app.request('http://localhost:5173/private', { method: 'POST', headers: { Origin: 'http://localhost:5173' } }, {} as Env)
  expect(own.status).toBe(200)
  expect(await own.json()).toEqual({ user: 'dev-user' })
  // Google mode without APP_ORIGIN still accepts same-origin writes (401 = origin accepted, no session) and refuses foreign ones.
  const noCanonical = await app.request('https://app.example.test/private', { method: 'POST', headers: { Origin: 'https://app.example.test' } }, { ...googleEnv } as Env)
  expect(noCanonical.status).toBe(401)
  const foreignNoCanonical = await app.request('https://app.example.test/private', { method: 'POST', headers: { Origin: 'https://evil.example' } }, { ...googleEnv } as Env)
  expect(foreignNoCanonical.status).toBe(403)
})

test('Google ID token verification accepts a valid token and returns the identity', async () => {
  clearGoogleCaches()
  const token = await signIdToken()
  const identity = await verifyGoogleIdToken(token, googleEnv.GOOGLE_CLIENT_ID, { fetch: jwksFetch as unknown as typeof fetch })
  expect(identity).toEqual({
    sub: 'google-user-1',
    email: 'maya@example.com',
    name: 'Maya Chen',
    picture: 'https://example.com/maya.png',
    emailVerified: true,
  })
})

test('Google ID token verification rejects wrong audience, issuer, expiry, unverified email and bad signatures', async () => {
  clearGoogleCaches()
  const opts = { fetch: jwksFetch as unknown as typeof fetch }
  const cases: Promise<string>[] = [
    signIdToken({ aud: 'someone-else' }),
    signIdToken({ iss: 'https://evil.example' }),
    signIdToken({ exp: Math.floor(Date.now() / 1000) - 120 }),
    signIdToken({ email_verified: false }),
    signIdToken({ sub: '' }),
  ]
  for (const token of cases) {
    await expect(verifyGoogleIdToken(await token, googleEnv.GOOGLE_CLIENT_ID, opts)).rejects.toThrow()
  }
  const valid = await signIdToken()
  const [header, payload, signature] = valid.split('.')
  const tampered = `${header}.${base64url(JSON.stringify({ ...JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))), sub: 'attacker' }))}.${signature}`
  await expect(verifyGoogleIdToken(tampered, googleEnv.GOOGLE_CLIENT_ID, opts)).rejects.toThrow()
  await expect(verifyGoogleIdToken('not.a.jwt', googleEnv.GOOGLE_CLIENT_ID, opts)).rejects.toThrow()
  expect(await verifyGoogleIdToken(await signIdToken({ iss: 'accounts.google.com' }), googleEnv.GOOGLE_CLIENT_ID, opts)).toMatchObject({ sub: 'google-user-1' })
})
