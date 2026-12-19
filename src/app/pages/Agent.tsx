import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowUp, CheckCircle2, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'

import { Button, ConfirmDialog, EmptyState, PageHeader, Spinner, useToast } from '../components/ui'
import { api, useAgentMessages, useInvalidate, useMe, type AgentMessagesResponse } from '../lib/api'
import { cx } from '../lib/cx'
import { relativeTime } from '../lib/format'
import type { AgentMessage } from '../../shared/types'

const SUGGESTIONS = [
  'What should I follow up on today?',
  'Summarise my open pipeline',
  'Find contacts at Northwind',
  'Create a task to call Maya Chen tomorrow',
]

export function Agent() {
  const { data: me } = useMe()
  const { data, isLoading, error } = useAgentMessages()
  const [input, setInput] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const queryClient = useQueryClient()
  const invalidate = useInvalidate()
  const toast = useToast()
  const bottomRef = useRef<HTMLDivElement>(null)

  const items = data?.items ?? []
  const configured = data?.configured ?? Boolean(me?.capabilities.ai)
  const model = data?.model ?? me?.capabilities.aiModel ?? null

  const send = useMutation({
    mutationFn: (message: string) =>
      api<{ userMessage: AgentMessage; assistantMessage: AgentMessage }>('/agent/messages', { method: 'POST', json: { message } }),
    onSuccess: (result) => {
      queryClient.setQueryData<AgentMessagesResponse>(['agent'], (previous) =>
        previous ? { ...previous, items: [...previous.items, result.userMessage, result.assistantMessage] } : previous,
      )
      void invalidate('overview', 'contacts', 'companies', 'deals', 'tasks', 'contact', 'company', 'deal', 'search')
    },
    onError: (_error, message) => {
      setInput((current) => current || message)
    },
  })

  const clear = useMutation({
    mutationFn: () => api('/agent/messages', { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.setQueryData<AgentMessagesResponse>(['agent'], (previous) => (previous ? { ...previous, items: [] } : previous))
      setConfirmClear(false)
      toast('Chat cleared')
    },
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [items.length, send.isPending])

  function submitMessage(text: string) {
    const message = text.trim()
    if (!message || send.isPending || !configured) return
    setInput('')
    send.mutate(message)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submitMessage(input)
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submitMessage(input)
    }
  }

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-[820px] flex-col px-5 pt-5 sm:px-8 sm:pt-8">
      <div className="flex items-start justify-between gap-3">
        <PageHeader
          title="AI Agent"
          subtitle={model ? `AI model: ${model}` : 'Ask about your pipeline and records'}
          actions={
            items.length > 0 ? (
              <Button variant="ghost" size="sm" onClick={() => setConfirmClear(true)}>
                <Trash2 className="size-3.5" />
                New chat
              </Button>
            ) : undefined
          }
        />
      </div>

      {!configured && !isLoading && (
        <div className="mt-4 rounded-card border border-warning/25 bg-warning-soft px-4 py-3 text-[13px] leading-relaxed text-warning">
          The AI agent is not connected yet. Add an AI provider key in the <code className="rounded-[5px] bg-surface/60 px-1.5 py-0.5 text-[12px]">OPENAI_API_KEY</code> secret on the server to turn it on.
        </div>
      )}

      <div className="scrollbar-thin mt-4 min-h-0 flex-1 overflow-y-auto pb-4">
        {isLoading ? (
          <div className="grid h-full place-items-center py-16">
            <Spinner />
          </div>
        ) : error ? (
          <EmptyState icon={<Sparkles />} title="Chat is not available" description={error.message} />
        ) : items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-8 text-center">
            <div className="grid size-12 place-items-center rounded-card bg-accent-soft text-accent">
              <Sparkles className="size-5" />
            </div>
            <p className="mt-4 text-[16px] font-medium">Ask Kinship AI about your workspace</p>
            <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-muted">
              It can read your contacts, companies and deals, and it can create tasks, add notes or move a deal stage when you ask. It only sees your own data.
            </p>
            <div className="mt-6 grid w-full max-w-[520px] gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={!configured}
                  onClick={() => submitMessage(suggestion)}
                  className="rounded-control border border-line-strong bg-surface px-3.5 py-2.5 text-left text-[13px] text-fg shadow-[0_1px_1px_rgb(20_20_24/0.04)] transition-colors hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {items.map((message) => (
              <li key={message.id} className={cx('flex flex-col', message.role === 'user' ? 'items-end' : 'items-start')}>
                <div
                  className={cx(
                    'max-w-[88%] whitespace-pre-wrap break-words rounded-[16px] px-3.5 py-2.5 text-[13.5px] leading-relaxed',
                    message.role === 'user' ? 'bg-fg text-white' : 'border border-line bg-surface-2/70 text-fg',
                  )}
                >
                  {message.content}
                </div>
                {message.actions && message.actions.length > 0 && (
                  <ul className="mt-1.5 flex max-w-[88%] flex-wrap gap-1.5">
                    {message.actions.map((action, index) => (
                      <li key={index} className="inline-flex items-center gap-1.5 rounded-[8px] bg-success-soft px-2 py-1 text-[12px] font-medium text-success">
                        <CheckCircle2 className="size-3.5" />
                        {action}
                      </li>
                    ))}
                  </ul>
                )}
                <span className="mt-1 px-1 text-[11px] text-faint">{relativeTime(message.createdAt)}</span>
              </li>
            ))}
            {send.isPending && (
              <li className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-[16px] border border-line bg-surface-2/70 px-3.5 py-2.5 text-[13px] text-muted">
                  <Spinner className="size-3.5" />
                  Thinking…
                </div>
              </li>
            )}
          </ul>
        )}
        {send.error && (
          <p role="alert" className="mt-3 rounded-control border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[13px] text-danger">
            {send.error.message}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={onSubmit} className="border-t border-line py-4">
        <div className="flex items-end gap-2 rounded-card border border-line-strong bg-surface p-2 shadow-[0_1px_2px_rgb(20_20_24/0.04)] focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent/15">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            maxLength={4000}
            disabled={!configured}
            aria-label="Message the AI agent"
            placeholder={configured ? 'Ask about contacts, deals, tasks…' : 'AI agent is not connected'}
            className="max-h-36 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-2 text-[13.5px] leading-relaxed text-fg outline-none placeholder:text-faint disabled:opacity-60"
          />
          <Button variant="primary" type="submit" size="icon" aria-label="Send message" loading={send.isPending} disabled={!configured || !input.trim()}>
            <ArrowUp />
          </Button>
        </div>
        <p className="mt-2 text-center text-[11.5px] text-faint">
          Enter sends, Shift+Enter adds a line. AI replies can be wrong, so check important details.
        </p>
      </form>

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => clear.mutate(undefined)}
        loading={clear.isPending}
        title="Start a new chat?"
        description="This deletes the whole conversation with the AI agent. Your contacts, deals and other workspace records stay."
        confirmLabel="Clear chat"
      />
    </div>
  )
}
