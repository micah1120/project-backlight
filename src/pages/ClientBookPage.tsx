import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookUser, Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import {
  formatStudioUsd,
  studioCardClass,
} from '@/components/dashboard/dashboardUi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/AuthContext'
import { BookMilestonePicker } from '@/components/dashboard/BookMilestonePicker'
import {
  createClientBookEntry,
  deleteClientBookEntry,
  ensureClientBookEntry,
  fetchClientBook,
  setClientBookMilestone,
} from '@/lib/studioClientBook'
import type { ClientBookEntry } from '@/lib/studioTypes'
import { cn } from '@/lib/utils'

const statusOptions: ClientBookEntry['status'][] = [
  'lead',
  'active',
  'past',
  'partner',
]

export function ClientBookPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const token = session?.access_token ?? ''
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<'add' | ClientBookEntry | null>(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['client-book'],
    queryFn: () => fetchClientBook(token),
    enabled: Boolean(token),
  })

  useEffect(() => {
    if (error instanceof Error && error.message === 'SESSION_EXPIRED') {
      navigate('/login', { replace: true, state: { from: '/dashboard/book' } })
    }
  }, [error, navigate])

  const entries = useMemo(() => {
    const needle = search.trim().toLowerCase()
    if (!needle || !data) return data ?? []
    return data.filter((entry) =>
      [entry.name, entry.email, entry.businessName ?? '', entry.phone]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    )
  }, [data, search])

  const saveMutation = useMutation({
    mutationFn: async (input: {
      mode: 'add' | 'edit'
      entry?: ClientBookEntry
      values: {
        name: string
        email: string
        phone: string
        businessName: string
        notes: string
        status: ClientBookEntry['status']
        milestoneStage: ClientBookEntry['milestoneStage']
      }
    }) => {
      const { mode, entry, values } = input
      if (mode === 'add') {
        await createClientBookEntry(token, {
          name: values.name,
          email: values.email || undefined,
          phone: values.phone || undefined,
          businessName: values.businessName || undefined,
          notes: values.notes || undefined,
          status: values.status,
          milestoneStage: values.milestoneStage,
        })
        return
      }
      if (!entry) return
      await ensureClientBookEntry(token, entry, {
        name: values.name,
        email: values.email || undefined,
        phone: values.phone || undefined,
        businessName: values.businessName || undefined,
        notes: values.notes || undefined,
        status: values.status,
        milestoneStage: values.milestoneStage,
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['client-book'] })
      setModal(null)
      toast.success('Client book updated')
    },
    onError: () => toast.error('Could not save — run migration 005_client_book.sql in Supabase if this is a new contact.'),
  })

  const milestoneMutation = useMutation({
    mutationFn: (input: { entry: ClientBookEntry; stage: ClientBookEntry['milestoneStage'] }) =>
      setClientBookMilestone(token, input.entry, input.stage),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['client-book'] })
    },
    onError: () =>
      toast.error(
        'Could not save milestone — run migrations 005 and 006 in Supabase if needed.',
      ),
  })

  const deleteMutation = useMutation({
    mutationFn: (bookId: string) => deleteClientBookEntry(token, bookId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['client-book'] })
      setModal(null)
      toast.success('Contact removed from book')
    },
    onError: () => toast.error('Could not delete contact'),
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Relationships
          </p>
          <h1 className="font-heading mt-1 text-3xl text-black sm:text-4xl">
            Client book
          </h1>
          <p className="mt-2 text-sm text-[#666]">
            Your book of business — projects from the site plus manual contacts.
          </p>
        </div>
        <Button
          type="button"
          className="rounded-full"
          onClick={() => setModal('add')}
        >
          <Plus className="size-4" aria-hidden />
          Add contact
        </Button>
      </header>

      <label className="relative mt-8 block">
        <span className="sr-only">Search client book</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#999]"
          aria-hidden
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or business…"
          className="w-full rounded-2xl border border-[#e8e8e8] bg-white py-3.5 pr-4 pl-11 text-sm text-black shadow-[0_8px_28px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#aaa] focus:border-black"
        />
      </label>

      {error &&
      !data?.length &&
      !(error instanceof Error && error.message === 'SESSION_EXPIRED') ? (
        <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          Could not load the client book. Try refreshing, or open Projects to confirm
          you are signed in.
        </p>
      ) : null}

      {isLoading ? (
        <p className="mt-8 text-sm text-[#666]">Loading client book…</p>
      ) : (
        <ul className="mt-8 grid gap-5 lg:grid-cols-2">
          {entries.map((entry) => {
            const openId =
              entry.primaryProjectId ?? entry.projectIds[0] ?? null
            return (
            <li key={entry.key}>
              <article className={cn(studioCardClass, 'h-full')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-[#f4f4f2]">
                      <BookUser className="size-5 text-[#555]" aria-hidden />
                    </span>
                    <div>
                      {openId ? (
                        <Link
                          to={`/dashboard/clients/${openId}`}
                          className="font-heading text-xl text-black hover:underline"
                        >
                          {entry.name}
                        </Link>
                      ) : (
                        <h2 className="font-heading text-xl text-black">
                          {entry.name}
                        </h2>
                      )}
                      {entry.businessName ? (
                        <p className="text-sm text-[#666]">{entry.businessName}</p>
                      ) : null}
                    </div>
                  </div>
                  <BookMilestonePicker
                    value={entry.milestoneStage}
                    disabled={milestoneMutation.isPending}
                    onChange={(stage) =>
                      milestoneMutation.mutate({ entry, stage })
                    }
                  />
                </div>

                <dl className="mt-5 grid gap-2 text-sm text-[#666]">
                  <div>{entry.email || '—'}</div>
                  <div>{entry.phone || '—'}</div>
                </dl>

                {entry.notes ? (
                  <p className="mt-4 text-sm leading-relaxed text-[#444]">
                    {entry.notes}
                  </p>
                ) : null}

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#eee] pt-4 text-sm">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                      Projects
                    </p>
                    <p className="mt-1 font-semibold text-black">
                      {entry.projectCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                      Quoted
                    </p>
                    <p className="mt-1 font-semibold text-black">
                      {formatStudioUsd(entry.totalQuoted)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                      Paid
                    </p>
                    <p className="mt-1 font-semibold text-emerald-800">
                      {formatStudioUsd(entry.totalPaid)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {entry.projectIds.map((id) => (
                    <Link
                      key={id}
                      to={`/dashboard/clients/${id}`}
                      className="rounded-full border border-[#ddd] px-3 py-1 font-mono text-xs font-semibold text-black hover:border-black"
                    >
                      {id}
                    </Link>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {openId ? (
                    <Link
                      to={`/dashboard/clients/${openId}`}
                      className="inline-flex h-9 items-center justify-center rounded-full bg-black px-4 text-sm font-medium text-white hover:bg-black/90"
                    >
                      Open client
                    </Link>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => setModal(entry)}
                  >
                    Edit notes
                  </Button>
                  {entry.bookId ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full text-red-800"
                      onClick={() => {
                        if (
                          entry.bookId &&
                          window.confirm('Remove this contact from the client book?')
                        ) {
                          deleteMutation.mutate(entry.bookId)
                        }
                      }}
                    >
                      Delete
                    </Button>
                  ) : null}
                </div>
              </article>
            </li>
            )
          })}
        </ul>
      )}

      {!isLoading && entries.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-[#ddd] bg-white/60 px-6 py-10 text-center text-sm text-[#666]">
          No contacts yet. When someone starts a project or signs an agreement on
          the site, they will show up here automatically.
        </p>
      ) : null}

      {modal ? (
        <BookModal
          mode={modal === 'add' ? 'add' : 'edit'}
          entry={modal === 'add' ? undefined : modal}
          saving={saveMutation.isPending}
          onClose={() => setModal(null)}
          onSave={(values) =>
            saveMutation.mutate({
              mode: modal === 'add' ? 'add' : 'edit',
              entry: modal === 'add' ? undefined : modal,
              values,
            })
          }
        />
      ) : null}
    </div>
  )
}

function BookModal({
  mode,
  entry,
  saving,
  onClose,
  onSave,
}: {
  mode: 'add' | 'edit'
  entry?: ClientBookEntry
  saving: boolean
  onClose: () => void
  onSave: (values: {
    name: string
    email: string
    phone: string
    businessName: string
    notes: string
    status: ClientBookEntry['status']
    milestoneStage: ClientBookEntry['milestoneStage']
  }) => void
}) {
  const [values, setValues] = useState({
    name: entry?.name ?? '',
    email: entry?.email ?? '',
    phone: entry?.phone ?? '',
    businessName: entry?.businessName ?? '',
    notes: entry?.notes ?? '',
    status: entry?.status ?? ('active' as ClientBookEntry['status']),
    milestoneStage:
      entry?.milestoneStage ?? ('pending' as ClientBookEntry['milestoneStage']),
  })

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <form
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        onSubmit={(e) => {
          e.preventDefault()
          onSave(values)
        }}
      >
        <h3 className="font-display text-lg font-bold text-black">
          {mode === 'add' ? 'Add contact' : 'Edit contact'}
        </h3>
        <div className="mt-4 grid gap-3">
          <Field label="Name" value={values.name} onChange={(v) => setValues((s) => ({ ...s, name: v }))} />
          <Field label="Email" value={values.email} onChange={(v) => setValues((s) => ({ ...s, email: v }))} />
          <Field label="Phone" value={values.phone} onChange={(v) => setValues((s) => ({ ...s, phone: v }))} />
          <Field label="Business" value={values.businessName} onChange={(v) => setValues((s) => ({ ...s, businessName: v }))} />
          <BookMilestonePicker
            value={values.milestoneStage}
            onChange={(milestoneStage) =>
              setValues((s) => ({ ...s, milestoneStage }))
            }
          />
          <label className="block text-sm">
            <span className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
              Relationship
            </span>
            <select
              className="mt-1 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm"
              value={values.status}
              onChange={(e) =>
                setValues((s) => ({
                  ...s,
                  status: e.target.value as ClientBookEntry['status'],
                }))
              }
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
              Notes
            </span>
            <textarea
              className="mt-1 min-h-[88px] w-full rounded-xl border border-input px-3 py-2 text-sm"
              value={values.notes}
              onChange={(e) => setValues((s) => ({ ...s, notes: e.target.value }))}
            />
          </label>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving || !values.name.trim()} className="rounded-full">
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="block text-sm">
      <span className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
        {label}
      </span>
      <Input
        className="mt-1 rounded-xl"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}