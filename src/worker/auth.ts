import type { Context, MiddlewareHandler } from 'hono'

import { randomToken, sha256Base64Url } from './crypto'
import type { AppContext, Env } from './env'
import { ensureUser, getUser } from './users'

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]'])

export const SESSION_COOKIE = 'kinship_session'
export const OAUTH_COOKIE = 'kinship_oauth'
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60

// One development identity, honoured only on a loopback origin when Google
// sign-in is not configured. It lets the template run before credentials are
// added and can never activate on a deployed site (its origin is never loopback).
export const DEV_USER: AuthUser = {
  sub: 'dev-user',
  name: 'Alex Morgan',
  email: 'alex@yourcompany.com',
  emailVerified: true,
}

export interface AuthUser {
  sub: string
  name?: string
  email?: string
  emailVerified: boolean
  picture?: string
}

export function isLoopback(request: Request): boolean {
  return LOOPBACK.has(new URL(request.url).hostname)
}

export function authMode(env: Env, request: Request): 'google' | 'development' | 'off' {
  const hasId = Boolean(env.GOOGLE_CLIENT_ID?.trim())
  const hasSecret = Boolean(env.GOOGLE_CLIENT_SECRET?.trim())
  if (hasId && hasSecret) return 'google'
  if (hasId || hasSecret) return 'off'
  return isLoopback(request) ? 'development' : 'off'
}

/** Canonical origin for redirects and same-origin checks, without a trailing slash. */
export function normalizeOrigin(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    return new URL(value).origin
  } catch {
    return null
  }
}

export function appOrigin(env: Env, request: Request): string | null {
  return (
    normalizeOrigin(env.PUBLIC_ORIGIN) ||
    normalizeOrigin(env.APP_ORIGIN) ||
    (authMode(env, request) === 'development' ? new URL(request.url).origin : null)
  )
}

/**
 * Mutations must come from the app origin (or the origin that actually served
 * the request, which can differ behind a proxy).
 */
export function sameOriginRequest(request: Request, origin: string): boolean {
  const header = request.headers.get('origin')
  if (!header) return false
  let requestOrigin: string
  try {
    requestOrigin = new URL(request.url).origin
  } catch {
    return false
  }
  const normalized = normalizeOrigin(header)
  return normalized !== null && (normalized === origin || normalized === requestOrigin)
}

/** Only same-site absolute paths are accepted as post-login destinations. */
export function safeReturnTo(value: string | null | undefined, fallback = '/app'): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > 500) return fallback
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f\u007f]/.test(trimmed)) return fallback
  return trimmed
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie')
  if (!header) return null
  for (const part of header.split(';')) {
    const index = part.indexOf('=')
    if (index < 0) continue
    if (part.slice(0, index).trim() !== name) continue
    const value = part.slice(index + 1).trim()
    try {
      return decodeURIComponent(value)
    } catch {
      return value
    }
  }
  return null
}

export async function createSession(db: D1Database, sub: string): Promise<{ token: string; expiresAt: number }> {
  const token = randomToken(32)
  const hash = await sha256Base64Url(token)
  const t = Date.now()
  const expiresAt = t + SESSION_TTL_SECONDS * 1000
  await db.batch([
    db.prepare(`DELETE FROM sessions WHERE expires_at < ?`).bind(t),
    db.prepare(`INSERT INTO sessions (token_hash, owner_sub, created_at, expires_at) VALUES (?, ?, ?, ?)`).bind(hash, sub, t, expiresAt),
  ])
  return { token, expiresAt }
}

export async function deleteSession(db: D1Database, token: string | null): Promise<void> {
  if (!token) return
  const hash = await sha256Base64Url(token)
  await db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).bind(hash).run()
}

export async function currentUser(env: Env, request: Request): Promise<AuthUser | null> {
  const mode = authMode(env, request)
  if (mode === 'development') return DEV_USER
  if (mode !== 'google' || !env.DB) return null
  const token = readCookie(request, SESSION_COOKIE)
  if (!token) return null
  const hash = await sha256Base64Url(token)
  const row = await env.DB.prepare(
    `SELECT u.sub, u.name, u.email, u.picture FROM sessions s JOIN users u ON u.sub = s.owner_sub
     WHERE s.token_hash = ? AND s.expires_at > ?`,
  )
    .bind(hash, Date.now())
    .first<Record<string, unknown>>()
  if (!row) return null
  const text = (value: unknown) => (typeof value === 'string' && value.length > 0 ? value : undefined)
  return {
    sub: String(row.sub),
    name: text(row.name),
    email: text(row.email),
    emailVerified: true,
    picture: text(row.picture),
  }
}

/** Requires a signed-in user and, for mutations, a same-origin request. */
export const requireUser: MiddlewareHandler<AppContext> = async (c, next) => {
  c.header('Cache-Control', 'private, no-store')
  const request = c.req.raw
  // Without a canonical origin configured, the origin that served the request
  // is the reference: browsers send it in the Origin header for same-origin writes.
  const origin = appOrigin(c.env, request) ?? new URL(request.url).origin
  if (request.method !== 'GET' && request.method !== 'HEAD' && !sameOriginRequest(request, origin)) {
    return c.json({ error: 'Cross-origin request refused.' }, 403)
  }
  const user = await currentUser(c.env, request)
  if (!user) return c.json({ error: 'Sign in required.' }, 401)
  c.set('user', user)
  await next()
}

/** Blocks workspace routes until the signed-in user has completed onboarding. */
export const requireOnboarded: MiddlewareHandler<AppContext> = async (c, next) => {
  const db = c.get('db') ?? c.env.DB
  if (!db) {
    return c.json({ error: 'database_missing', message: 'No database is attached yet. Add D1 storage named DB and redeploy.' }, 503)
  }
  const user = c.get('user')
  // Read on the hot path; only create the row when it does not exist yet.
  const profile = (await getUser(db, user.sub)) ?? (await ensureUser(db, user))
  if (!profile.onboardedAt) {
    return c.json({ error: 'onboarding_required', message: 'Add your details to finish setting up your workspace.' }, 409)
  }
  c.set('profile', profile)
  await next()
}

export function privateJson<T>(c: Context<AppContext>, body: T, status = 200) {
  c.header('Cache-Control', 'private, no-store')
  return c.json(body as never, status as never)
}
