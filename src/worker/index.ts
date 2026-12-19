import { Hono } from 'hono'

import { aiConfigured, aiModel } from './agent'
import { authMode, requireOnboarded, requireUser } from './auth'
import { requireDb } from './db'
import type { AppContext, Env } from './env'
import { google } from './google'
import { activities } from './routes/activities'
import { agent } from './routes/agent'
import { companies } from './routes/companies'
import { contacts } from './routes/contacts'
import { deals } from './routes/deals'
import { files } from './routes/files'
import { profile } from './routes/profile'
import { tasks } from './routes/tasks'
import { workspace } from './routes/workspace'

export const app = new Hono<AppContext>()

// Public: lets the app know how to sign in before any private call.
app.get('/api/auth/status', (c) => {
  const mode = authMode(c.env, c.req.raw)
  const ai = aiConfigured(c.env)
  c.header('Cache-Control', 'private, no-store')
  return c.json({ mode, database: Boolean(c.env.DB), files: Boolean(c.env.FILES), ai, model: ai ? aiModel(c.env) : null })
})

app.get('/api/health', (c) => c.json({ ok: true }))

// Sign in with Google: /auth/google/start, /auth/google/callback, /auth/google/signout.
app.route('/auth/google', google)

const api = new Hono<AppContext>()
api.use('*', requireDb, requireUser)
// Account and onboarding routes work before onboarding is complete.
api.route('/', profile)

// Everything below needs a completed profile and workspace.
const crm = new Hono<AppContext>()
crm.use('*', requireOnboarded)
crm.route('/', workspace)
crm.route('/contacts', contacts)
crm.route('/companies', companies)
crm.route('/deals', deals)
crm.route('/tasks', tasks)
crm.route('/activities', activities)
crm.route('/files', files)
crm.route('/agent', agent)
api.route('/', crm)
app.route('/api', api)

app.onError((error, c) => {
  console.error(error)
  return c.json({ error: 'Something went wrong.' }, 500)
})

app.notFound((c) => (c.req.path.startsWith('/api/') ? c.json({ error: 'Not found.' }, 404) : c.env.ASSETS.fetch(c.req.raw)))

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return Promise.resolve(app.fetch(request, env, ctx))
  },
}
