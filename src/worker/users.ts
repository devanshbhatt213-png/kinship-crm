import { PROFILE_ROLES, TEAM_SIZES, type UserProfile } from '../shared/types'
import { now } from './db'
import { seedWorkspace } from './seed'

export interface UserRecord {
  sub: string
  email: string | null
  name: string | null
  picture: string | null
  role: string | null
  company: string | null
  companySize: string | null
  goal: string | null
  onboardedAt: number | null
  createdAt: number
  updatedAt: number
}

export interface Identity {
  sub: string
  name?: string | null
  email?: string | null
  picture?: string | null
}

export interface CleanProfile {
  name: string
  company: string
  role: string
  companySize: string
  goal: string | null
}

type Row = Record<string, unknown>

const text = (value: unknown): string | null => (typeof value === 'string' && value.length > 0 ? value : null)
const number = (value: unknown): number | null => (value === null || value === undefined ? null : Number(value))

export function mapUserRow(row: Row): UserRecord {
  return {
    sub: String(row.sub),
    email: text(row.email),
    name: text(row.name),
    picture: text(row.picture),
    role: text(row.role),
    company: text(row.company),
    companySize: text(row.company_size),
    goal: text(row.goal),
    onboardedAt: number(row.onboarded_at),
    createdAt: Number(row.created_at ?? 0),
    updatedAt: Number(row.updated_at ?? 0),
  }
}

export function profileFromUser(user: UserRecord): UserProfile {
  return {
    sub: user.sub,
    ...(user.name ? { name: user.name } : {}),
    ...(user.email ? { email: user.email } : {}),
    ...(user.picture ? { picture: user.picture } : {}),
    onboarded: Boolean(user.onboardedAt),
    role: user.role,
    company: user.company,
    companySize: user.companySize,
    goal: user.goal,
  }
}

/** Creates the user row on first sign-in and refreshes Google profile fields on later visits. */
export async function ensureUser(db: D1Database, identity: Identity): Promise<UserRecord> {
  const t = now()
  await db
    .prepare(
      `INSERT INTO users (sub, email, name, picture, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(sub) DO UPDATE SET
         email = COALESCE(excluded.email, users.email),
         picture = COALESCE(excluded.picture, users.picture),
         name = COALESCE(NULLIF(users.name, ''), excluded.name)`,
    )
    .bind(identity.sub, identity.email ?? null, identity.name ?? null, identity.picture ?? null, t, t)
    .run()
  const row = await db.prepare(`SELECT * FROM users WHERE sub = ?`).bind(identity.sub).first<Row>()
  if (!row) throw new Error('User record could not be created.')
  return mapUserRow(row)
}

export async function getUser(db: D1Database, sub: string): Promise<UserRecord | null> {
  const row = await db.prepare(`SELECT * FROM users WHERE sub = ?`).bind(sub).first<Row>()
  return row ? mapUserRow(row) : null
}

export function defaultWorkspaceName(user: UserRecord): string {
  if (user.company?.trim()) return user.company.trim().slice(0, 60)
  return `${user.name?.split(' ')[0] ?? 'Your'}'s workspace`
}

/**
 * Returns the workspace for an onboarded user. A brand-new workspace is seeded
 * with sample data once; a workspace the user cleared stays empty.
 */
export async function ensureWorkspace(db: D1Database, owner: string, defaultName: string): Promise<{ name: string; seededAt: number | null }> {
  const read = () => db.prepare(`SELECT name, seeded_at FROM workspaces WHERE owner_sub = ?`).bind(owner).first<{ name: string; seeded_at: number | null }>()
  const existing = await read()
  if (existing) return { name: existing.name, seededAt: existing.seeded_at ?? null }

  const name = defaultName.trim().slice(0, 60) || 'Your workspace'
  const result = await db.prepare(`INSERT OR IGNORE INTO workspaces (owner_sub, name, created_at) VALUES (?, ?, ?)`).bind(owner, name, now()).run()
  const inserted = Number((result.meta as { changes?: number } | undefined)?.changes ?? 0) > 0
  if (inserted) await seedWorkspace(db, owner)
  const row = await read()
  return { name: row?.name ?? name, seededAt: row?.seeded_at ?? null }
}

export function validateProfile(input: unknown): { ok: true; value: CleanProfile } | { ok: false; error: string } {
  const data = input && typeof input === 'object' ? (input as Record<string, unknown>) : {}
  const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

  const name = clean(data.name, 80)
  if (name.length < 2) return { ok: false, error: 'Enter your full name.' }
  const company = clean(data.company, 80)
  if (!company) return { ok: false, error: 'Enter your company or organisation.' }
  const role = clean(data.role, 60)
  if (!(PROFILE_ROLES as readonly string[]).includes(role)) return { ok: false, error: 'Choose your role from the list.' }
  const companySize = clean(data.companySize, 40)
  if (!(TEAM_SIZES as readonly string[]).includes(companySize)) return { ok: false, error: 'Choose your team size from the list.' }
  const goal = clean(data.goal, 280)
  return { ok: true, value: { name, company, role, companySize, goal: goal || null } }
}
