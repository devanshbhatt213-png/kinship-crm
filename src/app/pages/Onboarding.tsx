import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, LogOut } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

import { Brand } from '../components/Brand'
import { Avatar, Button, Field, Input, Select, Textarea, useFieldId } from '../components/ui'
import { api, useMe } from '../lib/api'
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

// First-run screen for a new account. The workspace stays locked until these
// details are saved; the Worker enforces the same rule on every API route.
export function Onboarding() {
  const { data: me } = useMe()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [form, setForm] = useState(() => ({
    name: me?.user.name ?? '',
    company: me?.user.company ?? '',
    role: me?.user.role ?? '',
    companySize: me?.user.companySize ?? '',
    goal: me?.user.goal ?? '',
  }))

  const save = useMutation({
    mutationFn: () => api<Me>('/profile', { method: 'PATCH', json: form }),
    onSuccess: (result) => {
      queryClient.setQueryData(['me'], result)
      navigate('/app', { replace: true })
    },
  })

  if (!me) return null

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!save.isPending) save.mutate()
  }

  return (
    <div className="h-full overflow-y-auto bg-bg">
      <div className="mx-auto flex min-h-full w-full max-w-[560px] flex-col px-5 py-7 sm:px-8 sm:py-10">
        <div className="flex items-center justify-between gap-4">
          <Brand />
          {me.capabilities.auth === 'google' ? (
            <form method="post" action="/auth/google/signout">
              <input type="hidden" name="returnTo" value="/" />
              <Button type="submit" variant="ghost" size="sm">
                <LogOut className="size-3.5" />
                Sign out
              </Button>
            </form>
          ) : null}
        </div>

        <div className="my-8 flex items-center gap-3">
          <Avatar name={me.user.name ?? me.user.email ?? 'You'} hue={210} src={me.user.picture} size={44} />
          <div className="min-w-0">
            <p className="truncate text-[14px] font-medium">{me.user.name ?? 'Welcome'}</p>
            {me.user.email && <p className="truncate text-[12.5px] text-muted">{me.user.email}</p>}
          </div>
        </div>

        <div className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-7">
          <p className="flex items-center gap-2 text-[12.5px] font-medium text-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            One last step
          </p>
          <h1 className="mt-3 font-display text-[30px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[34px]">Tell us a little about you</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
            These details shape your workspace and help the AI assistant give answers that fit your work. You can change them later in Settings.
          </p>

          <form onSubmit={submit} className="mt-6 grid gap-4">
            <Field label="Full name">
              <FieldInput
                required
                autoComplete="name"
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Maya Chen"
              />
            </Field>
            <Field label="Company or organisation">
              <FieldInput
                required
                autoComplete="organization"
                maxLength={80}
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Northwind Traders"
              />
            </Field>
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
            <Field label="What do you want to improve first?" hint="Optional. For example: follow up with warm leads faster.">
              <FieldTextarea
                maxLength={280}
                rows={3}
                value={form.goal}
                onChange={(e) => setForm({ ...form, goal: e.target.value })}
                placeholder="Keep every deal moving without letting follow-ups slip."
              />
            </Field>
            {save.error && (
              <p role="alert" className="text-[13px] text-danger">
                {save.error.message}
              </p>
            )}
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] leading-relaxed text-faint">Your workspace starts with sample data that you can clear or replace at any time.</p>
              <Button variant="primary" type="submit" loading={save.isPending} disabled={!form.name.trim() || !form.company.trim() || !form.role || !form.companySize}>
                Open my workspace
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </form>
        </div>

        <p className="mt-6 text-center text-[12px] text-faint">
          Signed in with Google. Your details are stored with your workspace and are never sold.
        </p>
      </div>
    </div>
  )
}
