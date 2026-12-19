import { Hono } from 'hono'

import {
  OAUTH_COOKIE,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  appOrigin,
  authMode,
  createSession,
  deleteSession,
  readCookie,
  safeReturnTo,
  sameOriginRequest,
} from './auth'
import { decodeBase64UrlBytes, decodeJwtPart, randomToken } from './crypto'
import { ensureSchema, now } from './db'
import type { AppContext } from './env'
import { ensureUser } from './users'

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs'
const OAUTH_TTL_MS = 10 * 60 * 1000
const GOOGLE_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com'])

export interface GoogleIdentity {
  sub: string
  email?: string
  name?: string
  picture?: string
  emailVerified: boolean
}

interface GoogleKey extends JsonWebKey {
  kid?: string
}

let jwksCache: { keys: GoogleKey[]; expiresAt: number } | null = null

export function clearGoogleCaches() {
  jwksCache = null
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

async function getJwks(force: boolean, fetchImpl: typeof fetch): Promise<GoogleKey[]> {
  if (!force && jwksCache && jwksCache.expiresAt > Date.now()) return jwksCache.keys
  const response = await fetchImpl(GOOGLE_JWKS_URL)
  if (!response.ok) throw new Error('Google keys could not be fetched.')
  const data = (await response.json()) as { keys?: GoogleKey[] }
  const keys = Array.isArray(data.keys) ? data.keys : []
  const maxAge = Number(/max-age=(\d+)/i.exec(response.headers.get('cache-control') ?? '')?.[1] ?? 3600)
  const ttl = Math.min(86_400, Math.max(60, Number.isFinite(maxAge) ? maxAge : 3600))
  jwksCache = { keys, expiresAt: Date.now() + ttl * 1000 }
  return keys
}

/**
 * Verifies a Google ID token: RS256 signature against Google's published keys,
 * issuer, audience, expiry and email verification.
 */
export async function verifyGoogleIdToken(
  idToken: string,
  clientId: string,
  options: { fetch?: typeof fetch; now?: number } = {},
): Promise<GoogleIdentity> {
  const fetchImpl = options.fetch ?? fetch
  const currentTime = options.now ?? Date.now()
  const parts = idToken.split('.')
  if (parts.length !== 3) throw new Error('The sign-in token is malformed.')

  const header = decodeJwtPart(parts[0]) as { alg?: string; kid?: string } | null
  if (!header || header.alg !== 'RS256') throw new Error('The sign-in token uses an unsupported algorithm.')
  const payload = decodeJwtPart(parts[1]) as Record<string, unknown> | null
  if (!payload) throw new Error('The sign-in token has no payload.')

  const signature = decodeBase64UrlBytes(parts[2])
  if (!signature) throw new Error('The sign-in token signature is malformed.')

  let keys = await getJwks(false, fetchImpl)
  const pick = (list: GoogleKey[]) => (header.kid ? list.find((key) => key.kid === header.kid) : list[0])
  let jwk = pick(keys)
  if (!jwk) {
    keys = await getJwks(true, fetchImpl)
    jwk = pick(keys)
  }
  if (!jwk) throw new Error('The sign-in token was signed with an unknown key.')

  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    signature as unknown as BufferSource,
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
  )
  if (!valid) throw new Error('The sign-in token signature is not valid.')

  if (typeof payload.iss !== 'string' || !GOOGLE_ISSUERS.has(payload.iss)) throw new Error('The sign-in token has an unexpected issuer.')
  const audience = Array.isArray(payload.aud) ? payload.aud : [payload.aud]
  if (!audience.includes(clientId)) throw new Error('The sign-in token was minted for another app.')
  if (typeof payload.exp !== 'number' || payload.exp * 1000 <= currentTime - 30_000) throw new Error('The sign-in token has expired.')
  if (typeof payload.iat === 'number' && payload.iat * 1000 > currentTime + 5 * 60_000) throw new Error('The sign-in token is not valid yet.')
  if (typeof payload.sub !== 'string' || !payload.sub) throw new Error('The sign-in token has no subject.')
  if (payload.email_verified !== true && payload.email_verified !== 'true') throw new Error('The Google account email is not verified.')

  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)
  return {
    sub: payload.sub,
    email: text(payload.email)?.toLowerCase(),
    name: text(payload.name),
    picture: text(payload.picture),
    emailVerified: true,
  }
}

function isSecureOrigin(origin: string): boolean {
  return origin.startsWith('https://')
}

interface CookieOptions {
  path?: string
  maxAge?: number
  secure?: boolean
  clear?: boolean
}

function serializeCookie(name: string, value: string, options: CookieOptions = {}): string {
  const parts = [`${name}=${value}`, `Path=${options.path ?? '/'}`, 'HttpOnly', 'SameSite=Lax']
  if (options.clear) {
    parts.push('Max-Age=0', 'Expires=Thu, 01 Jan 1970 00:00:00 GMT')
  } else if (options.maxAge !== undefined) {
    parts.push(`Max-Age=${Math.floor(options.maxAge)}`)
  }
  if (options.secure) parts.push('Secure')
  return parts.join('; ')
}

function redirectResponse(location: string, status: 302 | 303, cookies: string[] = []): Response {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' })
  for (const cookie of cookies) headers.append('Set-Cookie', cookie)
  return new Response(null, { status, headers })
}

function appRedirect(origin: string, path: string, cookies: string[] = [], status: 302 | 303 = 303): Response {
  return redirectResponse(`${origin}${path}`, status, cookies)
}

type AuthErrorCode = 'access_denied' | 'expired' | 'failed' | 'not_configured' | 'database_missing'

export const google = new Hono<AppContext>()

google.get('/start', async (c) => {
  const request = c.req.raw
  const origin = appOrigin(c.env, request) ?? new URL(request.url).origin
  if (authMode(c.env, request) !== 'google') return appRedirect(origin, '/app?authError=not_configured')
  const db = c.env.DB
  if (!db) return appRedirect(origin, '/app?authError=database_missing')
  await ensureSchema(db)

  const returnTo = safeReturnTo(c.req.query('returnTo'))
  const state = randomToken(24)
  const verifier = randomToken(48)
  const challenge = base64UrlEncode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))

  await db.batch([
    db.prepare(`DELETE FROM oauth_states WHERE expires_at < ?`).bind(now()),
    db.prepare(`INSERT INTO oauth_states (state, verifier, return_to, expires_at) VALUES (?, ?, ?, ?)`).bind(state, verifier, returnTo, now() + OAUTH_TTL_MS),
  ])

  const url = new URL(GOOGLE_AUTH_URL)
  url.searchParams.set('client_id', c.env.GOOGLE_CLIENT_ID!.trim())
  url.searchParams.set('redirect_uri', `${origin}/auth/google/callback`)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', 'openid email profile')
  url.searchParams.set('state', state)
  url.searchParams.set('code_challenge', challenge)
  url.searchParams.set('code_challenge_method', 'S256')
  url.searchParams.set('prompt', 'select_account')
  url.searchParams.set('access_type', 'online')

  const cookie = serializeCookie(OAUTH_COOKIE, state, { path: '/auth/google', maxAge: OAUTH_TTL_MS / 1000, secure: isSecureOrigin(origin) })
  return redirectResponse(url.toString(), 302, [cookie])
})

google.get('/callback', async (c) => {
  const request = c.req.raw
  const origin = appOrigin(c.env, request) ?? new URL(request.url).origin
  const db = c.env.DB
  const clearOauth = serializeCookie(OAUTH_COOKIE, '', { path: '/auth/google', secure: isSecureOrigin(origin), clear: true })
  const fail = (code: AuthErrorCode) => appRedirect(origin, `/app?authError=${code}`, [clearOauth])

  if (authMode(c.env, request) !== 'google') return fail('not_configured')
  if (!db) return fail('database_missing')
  await ensureSchema(db)

  const error = c.req.query('error')
  const code = c.req.query('code')
  const state = c.req.query('state')
  const cookieState = readCookie(request, OAUTH_COOKIE)

  if (error) return fail(error === 'access_denied' ? 'access_denied' : 'failed')
  if (!code || !state || !cookieState || state !== cookieState) return fail('failed')

  const stored = await db
    .prepare(`SELECT state, verifier, return_to, expires_at FROM oauth_states WHERE state = ?`)
    .bind(state)
    .first<{ state: string; verifier: string; return_to: string; expires_at: number }>()
  // One-time use: remove the state before doing anything else so a replayed callback fails.
  await db.prepare(`DELETE FROM oauth_states WHERE state = ?`).bind(state).run()
  if (!stored) return fail('failed')
  if (stored.expires_at < now()) return fail('expired')

  let idToken: string
  try {
    const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: c.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: c.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: `${origin}/auth/google/callback`,
        grant_type: 'authorization_code',
        code_verifier: stored.verifier,
      }).toString(),
    })
    if (!tokenResponse.ok) {
      console.error('Google token exchange failed', tokenResponse.status)
      return fail('failed')
    }
    const tokens = (await tokenResponse.json()) as { id_token?: string }
    if (!tokens.id_token) return fail('failed')
    idToken = tokens.id_token
  } catch (exchangeError) {
    console.error('Google token exchange error', exchangeError)
    return fail('failed')
  }

  let identity: GoogleIdentity
  try {
    identity = await verifyGoogleIdToken(idToken, c.env.GOOGLE_CLIENT_ID!.trim())
  } catch (verifyError) {
    console.error('Google ID token verification failed', verifyError)
    return fail('failed')
  }

  const user = await ensureUser(db, {
    sub: identity.sub,
    email: identity.email ?? null,
    name: identity.name ?? null,
    picture: identity.picture ?? null,
  })
  const session = await createSession(db, user.sub)
  const sessionCookie = serializeCookie(SESSION_COOKIE, session.token, {
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
    secure: isSecureOrigin(origin),
  })
  return appRedirect(origin, safeReturnTo(stored.return_to), [clearOauth, sessionCookie])
})

google.post('/signout', async (c) => {
  const request = c.req.raw
  const origin = appOrigin(c.env, request) ?? new URL(request.url).origin
  if (!sameOriginRequest(request, origin)) {
    return c.json({ error: 'Cross-origin request refused.' }, 403)
  }
  let returnTo = '/'
  try {
    const body = await c.req.parseBody()
    if (typeof body.returnTo === 'string') returnTo = safeReturnTo(body.returnTo, '/')
  } catch {
    /* empty body */
  }
  if (returnTo.startsWith('/app')) returnTo = '/'
  try {
    if (c.env.DB) {
      await ensureSchema(c.env.DB)
      await deleteSession(c.env.DB, readCookie(request, SESSION_COOKIE))
    }
  } catch (signoutError) {
    console.error('Sign out failed', signoutError)
  }
  const clearSession = serializeCookie(SESSION_COOKIE, '', { path: '/', secure: isSecureOrigin(origin), clear: true })
  return appRedirect(origin, returnTo, [clearSession])
})
