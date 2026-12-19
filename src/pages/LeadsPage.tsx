import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Mail, Pencil, PhoneCall, Plus, Search, Trash2, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import {
  formatStudioUsd,
  studioCardClass,
} from '@/components/dashboard/dashboardUi'
import { LeadRecordDialog } from '@/components/dashboard/LeadRecordDialog'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import {
  createStudioLead,
  deleteStudioLead,
  fetchStudioLeads,
  formatLeadSubmittedAt,
  updateStudioLead,
  type StudioLead,
  type StudioLeadInput,
} from '@/lib/studioLeads'
import { cn } from '@/lib/utils'

function LeadCard({
  lead,
  onEdit,
  onDelete,
}: {
  lead: StudioLead
  onEdit: (lead: StudioLead) => void
  onDelete: (lead: StudioLead) => void
}) {
  const inner = (
    <article>
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
            lead.source === 'schedule_call'
              ? 'bg-black text-white'
              : 'border border-[#ddd] bg-[#fafafa] text-[#444]',
          )}
        >
          {lead.sourceLabel}
        </span>
        <time
          dateTime={lead.createdAt}
          className="text-xs text-[#999]"
        >
          {formatLeadSubmittedAt(lead.createdAt)}
        </time>
      </div>
      <h2 className="font-heading mt-4 text-xl text-black">{lead.projectTitle}</h2>
      {lead.businessName ? (
        <p className="mt-1 text-sm text-[#888]">{lead.businessName}</p>
      ) : null}
      <dl className="mt-5 grid gap-3 border-t border-[#eee] pt-4 text-sm">
        <div>
          <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
            Name
          </dt>
          <dd className="mt-1 font-medium text-black">{lead.name || '—'}</dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
            Email
          </dt>
          <dd className="mt-1 text-[#444]">
            {lead.email ? (
              <a
                href={`mailto:${lead.email}`}
                className="font-medium text-black underline-offset-2 hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {lead.email}
              </a>
            ) : (
              '—'
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
            Phone
          </dt>
          <dd className="mt-1 font-medium text-black">
            {lead.phone || 'Not provided'}
          </dd>
        </div>
        {lead.serviceType ? (
          <div>
            <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
              Service
            </dt>
            <dd className="mt-1 text-[#666]">{lead.serviceType}</dd>
          </div>
        ) : null}
        {lead.callLabel ? (
          <div>
            <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
              Call time
            </dt>
            <dd className="mt-1 font-medium text-black">{lead.callLabel}</dd>
          </div>
        ) : null}
      </dl>
      {lead.message ? (
        <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-[#555]">
          {lead.message}
        </p>
      ) : null}
      <dl className="mt-5 grid grid-cols-2 gap-2 border-t border-[#eee] pt-4 text-sm">
        {lead.quoteTotal != null && lead.quoteTotal > 0 ? (
          <div>
            <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
              Quote
            </dt>
            <dd className="mt-1 font-semibold text-black">
              {formatStudioUsd(lead.quoteTotal)}
            </dd>
          </div>
        ) : null}
        {lead.projectId ? (
          <div className={lead.quoteTotal ? '' : 'col-span-2'}>
            <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
              Project
            </dt>
            <dd className="mt-1 font-mono text-xs font-semibold text-black">
              {lead.projectId}
            </dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-5 flex flex-wrap gap-2 border-t border-[#eee] pt-4">
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onEdit(lead)
          }}
        >
          <Pencil className="size-4" aria-hidden />
          Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          className="rounded-full text-red-800"
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onDelete(lead)
          }}
        >
          <Trash2 className="size-4" aria-hidden />
          Delete
        </Button>
      </div>
    </article>
  )

  if (lead.projectId) {
    return (
      <Link
        to={`/dashboard/clients/${lead.projectId}`}
        className={cn(
          studioCardClass,
          'block h-full transition-shadow hover:shadow-[0_16px_48px_rgba(0,0,0,0.09)]',
        )}
      >
        {inner}
      </Link>
    )
  }

  return <div className={cn(studioCardClass, 'h-full')}>{inner}</div>
}

export function LeadsPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const token = session?.access_token ?? ''
  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<'add' | StudioLead | null>(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['studio-leads'],
    queryFn: () => fetchStudioLeads(token),
    enabled: Boolean(token),
  })

  const saveMutation = useMutation({
    mutationFn: (input: StudioLeadInput) => {
      if (editor && editor !== 'add') {
        return updateStudioLead(token, editor.submissionId, input)
      }
      return createStudioLead(token, input)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['studio-leads'] })
      void queryClient.invalidateQueries({ queryKey: ['studio-calls'] })
      setEditor(null)
      toast.success(editor === 'add' ? 'Lead added' : 'Lead saved')
    },
    onError: () => toast.error('Could not save lead'),
  })

  const deleteMutation = useMutation({
    mutationFn: (submissionId: string) => deleteStudioLead(token, submissionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['studio-leads'] })
      void queryClient.invalidateQueries({ queryKey: ['studio-calls'] })
      toast.success('Lead removed')
    },
    onError: () => toast.error('Could not delete lead'),
  })

  useEffect(() => {
    if (error instanceof Error && error.message === 'SESSION_EXPIRED') {
      navigate('/login', { replace: true, state: { from: '/dashboard/leads' } })
    }
  }, [error, navigate])

  const leads = useMemo(() => {
    const needle = search.trim().toLowerCase()
    const list = data ?? []
    if (!needle) return list
    return list.filter((lead) =>
      [
        lead.name,
        lead.email,
        lead.phone,
        lead.projectTitle,
        lead.serviceType ?? '',
        lead.sourceLabel,
        lead.message ?? '',
        lead.callLabel ?? '',
        lead.projectId ?? '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    )
  }, [data, search])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Pipeline
          </p>
          <h1 className="font-heading mt-1 text-3xl text-black sm:text-4xl">
            Leads
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#666]">
            Inbound interest from Schedule a call and the contact page. Add,
            edit, or remove a lead here. When a lead ties to a project ID, open
            the card to jump to that client.
          </p>
        </div>
        <Button type="button" className="rounded-full" onClick={() => setEditor('add')}>
          <Plus className="size-4" aria-hidden />
          Add lead
        </Button>
      </header>

      <label className="relative mt-8 block">
        <span className="sr-only">Search leads</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#999]"
          aria-hidden
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, message, or service…"
          className="w-full rounded-2xl border border-[#e8e8e8] bg-white py-3.5 pr-4 pl-11 text-sm text-black shadow-[0_8px_28px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#aaa] focus:border-black"
        />
      </label>

      {isLoading ? (
        <p className="mt-8 text-sm text-[#666]">Loading leads…</p>
      ) : error && !(error instanceof Error && error.message === 'SESSION_EXPIRED') ? (
        <p className="mt-8 text-sm text-red-800">Could not load leads.</p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {leads.map((lead) => (
            <li key={lead.id}>
              <LeadCard
              lead={lead}
              onEdit={setEditor}
              onDelete={(row) => {
                if (window.confirm(`Delete the lead for ${row.name || row.email}?`)) {
                  deleteMutation.mutate(row.submissionId)
                }
              }}
            />
            </li>
          ))}
        </ul>
      )}

      {!isLoading && !error && leads.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-[#ddd] bg-white/60 px-6 py-14 text-center">
          <UserPlus className="size-8 text-[#bbb]" aria-hidden />
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-[#666]">
            <PhoneCall className="size-4" aria-hidden />
            No leads yet. Schedule a call requests and contact form messages
            appear here.
          </p>
          <p className="mt-2 flex items-center justify-center gap-2 text-xs text-[#999]">
            <Mail className="size-3.5" aria-hidden />
            Unsigned quote projects stay on the main Projects list.
          </p>
        </div>
      ) : null}

      <LeadRecordDialog
        open={editor != null}
        creating={editor === 'add'}
        lead={editor && editor !== 'add' ? editor : null}
        saving={saveMutation.isPending}
        onClose={() => setEditor(null)}
        onSave={(input) => saveMutation.mutate(input)}
      />
    </div>
  )
}