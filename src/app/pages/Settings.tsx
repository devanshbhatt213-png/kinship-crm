import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { Avatar, Badge, Button, ConfirmDialog, Field, Input, PageHeader, Select, Textarea, useFieldId, useToast } from '../components/ui'
import { api, useApiMutation, useMe } from '../lib/api'
import { PROFILE_ROLES, TEAM_SIZES, type Me } from '../../shared/types'

function FieldInput(props: React.ComponentPropsWithoutRef<typeof Input>) {
  const id = useFieldId()
  return <Input id={id} {...props} />
}
function FieldSelect(props: React.ComponentPropsWithoutRef<typeof Select>) {
  const id = useFieldId()
  return <Select id={id} {...props} />
}
function FieldTextarea(props: React.ComponentPropsWithoutRef<typeof Textarea>) {
  const id = useFieldId()
  return <Textarea id={id} {...props} />
}

export function Settings() {
  const { data: me } = useMe()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [name, setName] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<'reset' | 'clear' | null>(null)
  const [form, setForm] = useState(() => ({
    name: me?.user.name ?? '',
    company: me?.user.company ?? '',
    role: me?.user.role ?? '',
    companySize: me?.user.companySize ?? '',
    goal: me?.user.goal ?? '',
  }))

  const saveProfile = useMutation({
    mutationFn: () => api<Me>('/profile', { method: 'PATCH', json: form }),
    onSuccess: (result) => {
      queryClient.setQueryData(['me'], result)
      toast('Profile saved')
    },
  })

  const rename = useApiMutation((value: string) => api('/workspace', { method: 'PATCH', json: { name: value } }), ['me'], {
    onSuccess: () => {
      setName(null)
      toast('Workspace renamed')
    },
  })
  const reset = useApiMutation(() => api('/workspace/reset', { method: 'POST' }), ['me', 'overview', 'contacts', 'companies', 'deals', 'tasks', 'agent'], {
    onSuccess: () => {
      setConfirm(null)
      toast('Sample data restored')
    },
  })
  const clear = useApiMutation(() => api('/workspace/data', { method: 'DELETE' }), ['me', 'overview', 'contacts', 'companies', 'deals', 'tasks', 'agent'], {
    onSuccess: () => {
      setConfirm(null)
      toast('Workspace cleared')
    },
  })

  if (!me) return null
  const workspaceName = me.workspace?.name ?? ''
  const value = name ?? workspaceName
  const profileDirty =
    form.name !== (me.user.name ?? '') ||
    form.company !== (me.user.company ?? '') ||
    form.role !== (me.user.role ?? '') ||
    form.companySize !== (me.user.companySize ?? '') ||
    form.goal !== (me.user.goal ?? '')

  return (
    <div className="mx-auto max-w-[720px] p-5 sm:p-8">
      <PageHeader title="Settings" />

      <section className="mt-8">
        <h2 className="text-[14px] font-semibold">Account</h2>
        <div className="mt-3 flex items-center gap-4 rounded-card border border-line p-4">
          <Avatar name={me.user.name ?? me.user.email ?? 'You'} hue={210} src={me.user.picture} size={48} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-medium">{me.user.name ?? 'Signed in'}</p>
            {me.user.email && <p className="truncate text-[13px] text-muted">{me.user.email}</p>}
          </div>
          {me.capabilities.auth === 'google' ? (
            <form method="post" action="/auth/google/signout">
              <input type="hidden" name="returnTo" value="/" />
              <Button type="submit">Sign out</Button>
            </form>
          ) : (
            <Badge tone="warning">Development user</Badge>
          )}
        </div>
        {me.capabilities.auth === 'development' && (
          <p className="mt-2 text-[12.5px] text-faint">Sign in with Google is not configured on this server. Locally the app signs in you in as a development user; add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to use real Google accounts.</p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-[14px] font-semibold">Your details</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!saveProfile.isPending) saveProfile.mutate()
          }}
          className="mt-3 grid gap-4 rounded-card border border-line p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <FieldInput required maxLength={80} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Company or organisation">
              <FieldInput required maxLength={80} autoComplete="organization" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your role">
              <FieldSelect required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="" disabled>
                  Choose your role
                </option>
                {PROFILE_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </FieldSelect>
            </Field>
            <Field label="Team size">
              <FieldSelect required value={form.companySize} onChange={(e) => setForm({ ...form, companySize: e.target.value })}>
                <option value="" disabled>
                  Choose team size
                </option>
                {TEAM_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </FieldSelect>
            </Field>
          </div>
          <Field label="What do you want to improve first?" hint="Optional. Shown to the AI agent for context.">
            <FieldTextarea maxLength={280} rows={2} value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} />
          </Field>
          {saveProfile.error && <p className="text-[13px] text-danger">{saveProfile.error.message}</p>}
          <div className="flex justify-end">
            <Button variant="primary" type="submit" loading={saveProfile.isPending} disabled={!profileDirty || !form.name.trim() || !form.company.trim() || !form.role || !form.companySize}>
              Save details
            </Button>
          </div>
        </form>
      </section>

      <section className="mt-8">
        <h2 className="text-[14px] font-semibold">Workspace</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (value.trim() && value !== workspaceName) rename.mutate(value.trim())
          }}
          className="mt-3 flex items-end gap-2"
        >
          <Field label="Name" className="flex-1">
            <Input value={value} onChange={(e) => setName(e.target.value)} maxLength={60} disabled={!me.workspace} />
          </Field>
          <Button variant="primary" type="submit" loading={rename.isPending} disabled={!me.workspace || !value.trim() || value === workspaceName}>
            Save
          </Button>
        </form>
      </section>

      <section className="mt-8">
        <h2 className="text-[14px] font-semibold">Connections</h2>
        <ul className="mt-3 divide-y divide-line rounded-card border border-line">
          {(
            [
              ['Database', me.capabilities.database, 'Cloudflare D1 via the DB binding'],
              ['File storage', me.capabilities.files, 'Cloudflare R2 via the FILES binding'],
              ['Google sign-in', me.capabilities.auth === 'google', me.capabilities.auth === 'google' ? 'Google OAuth 2.0' : 'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET not set'],
              ['AI agent', me.capabilities.ai, me.capabilities.ai ? `Model · ${me.capabilities.aiModel}` : 'OPENAI_API_KEY not set'],
            ] as [string, boolean, string][]
          ).map(([label, ok, detail]) => (
            <li key={label} className="flex h-13 items-center gap-3 px-4">
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-medium">{label}</span>
                <span className="block truncate text-[12px] text-faint">{detail}</span>
              </span>
              <Badge tone={ok ? 'success' : 'neutral'} dot>
                {ok ? 'Connected' : 'Not connected'}
              </Badge>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-[14px] font-semibold">Data</h2>
        <div className="mt-3 divide-y divide-line rounded-card border border-line">
          <div className="flex items-center gap-3 p-4">
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-medium">Restore sample data</span>
              <span className="block text-[12.5px] text-muted">Replaces everything with the starter companies, contacts and deals. AI chat history is cleared too.</span>
            </span>
            <Button onClick={() => setConfirm('reset')}>Restore</Button>
          </div>
          <div className="flex items-center gap-3 p-4">
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-medium">Clear workspace</span>
              <span className="block text-[12.5px] text-muted">Deletes every record, file and AI chat message. This cannot be undone.</span>
            </span>
            <Button variant="danger" onClick={() => setConfirm('clear')}>
              Clear
            </Button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirm === 'reset'}
        onClose={() => setConfirm(null)}
        onConfirm={() => reset.mutate(undefined)}
        loading={reset.isPending}
        title="Restore sample data?"
        description="Everything in the workspace is replaced with the starter data, and AI chat history is cleared."
        confirmLabel="Restore"
      />
      <ConfirmDialog
        open={confirm === 'clear'}
        onClose={() => setConfirm(null)}
        onConfirm={() => clear.mutate(undefined)}
        loading={clear.isPending}
        title="Clear the workspace?"
        description="Every contact, company, deal, task, note, file and AI chat message is deleted."
        confirmLabel="Clear everything"
      />
    </div>
  )
}
