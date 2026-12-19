import type { AuthUser } from './auth'
import type { UserRecord } from './users'

export interface Env {
  ASSETS: Fetcher
  // Attached by Freebuff Sites once provisioned (sites_setup add_storage).
  DB?: D1Database
  FILES?: R2Bucket
  // Public origin used for OAuth redirects and same-origin checks. Sites
  // injects APP_ORIGIN when auth is enabled; PUBLIC_ORIGIN can override it.
  APP_ORIGIN?: string
  PUBLIC_ORIGIN?: string
  // Sign in with Google (Google Auth Platform web client).
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  // AI agent (any OpenAI-compatible Chat Completions API). The OPENAI_* names
  // are kept for compatibility; production uses Groq through these settings.
  OPENAI_API_KEY?: string
  OPENAI_MODEL?: string
  OPENAI_BASE_URL?: string
}

export type Variables = {
  user: AuthUser
  db: D1Database
  profile: UserRecord
}

export type AppContext = { Bindings: Env; Variables: Variables }
