import { useQuery } from '@tanstack/react-query'
import { Search, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  formatStudioUsd,
  studioCardClass,
} from '@/components/dashboard/dashboardUi'
import { ProjectStageIndicator } from '@/components/dashboard/ProjectStageIndicator'
import { useAuth } from '@/contexts/AuthContext'
import { bookStageFromPipelineProject } from '@/lib/bookMilestone'
import { fetchStudioLeads } from '@/lib/studioLeads'
import { cn } from '@/lib/utils'

export function LeadsPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const token = session?.access_token ?? ''
  const [search, setSearch] = useState('')

  const { data, isLoading, error } = useQuery({
    queryKey: ['studio-leads'],
    queryFn: () => fetchStudioLeads(token),
    enabled: Boolean(token),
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
        lead.businessName ?? '',
        lead.projectTitle,
        lead.serviceType ?? '',
        lead.id,
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    )
  }, [data, search])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      <header>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
          Pipeline
        </p>
        <h1 className="font-heading mt-1 text-3xl text-black sm:text-4xl">
          Leads
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#666]">
          Quotes built on the site — client info gathered, agreement not signed
          yet. Open a card to review scope and move them forward.
        </p>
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
          placeholder="Search name, email, business, or project ID…"
          className="w-full rounded-2xl border border-[#e8e8e8] bg-white py-3.5 pr-4 pl-11 text-sm text-black shadow-[0_8px_28px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#aaa] focus:border-black"
        />
      </label>

      {isLoading ? (
        <p className="mt-8 text-sm text-[#666]">Loading leads…</p>
      ) : error && !(error instanceof Error && error.message === 'SESSION_EXPIRED') ? (
        <p className="mt-8 text-sm text-red-800">Could not load leads.</p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {leads.map((lead) => {
            const stage = bookStageFromPipelineProject({
              quoteTotal: lead.quoteTotal,
              amountPaid: lead.amountPaid,
              depositDue: lead.depositDue,
              financialMilestone: lead.milestone,
              hasSignedAgreement: false,
            })
            return (
              <li key={lead.id}>
                <Link
                  to={`/dashboard/clients/${lead.id}`}
                  className={cn(
                    studioCardClass,
                    'block h-full transition-shadow hover:shadow-[0_16px_48px_rgba(0,0,0,0.09)]',
                  )}
                >
                  <article>
                    <div className="flex items-start justify-between gap-2">
                      <ProjectStageIndicator stage={stage} />
                      <span className="font-mono text-xs font-semibold text-black">
                        {lead.id}
                      </span>
                    </div>
                    <h2 className="font-heading mt-4 text-xl text-black">
                      {lead.projectTitle}
                    </h2>
                    <p className="mt-1 text-sm text-[#666]">
                      {[lead.name, lead.businessName].filter(Boolean).join(' · ')}
                    </p>
                    <dl className="mt-5 space-y-1 text-sm text-[#666]">
                      <div>{lead.email}</div>
                      <div>{lead.phone || '—'}</div>
                      {lead.serviceType ? (
                        <div className="text-[#888]">{lead.serviceType}</div>
                      ) : null}
                    </dl>
                    <dl className="mt-5 grid grid-cols-2 gap-2 border-t border-[#eee] pt-4 text-sm">
                      <div>
                        <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                          Quote
                        </dt>
                        <dd className="mt-1 font-semibold text-black">
                          {formatStudioUsd(lead.quoteTotal)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                          Status
                        </dt>
                        <dd className="mt-1 font-semibold text-[#555]">
                          {lead.milestoneLabel}
                        </dd>
                      </div>
                    </dl>
                  </article>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {!isLoading && !error && leads.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-[#ddd] bg-white/60 px-6 py-14 text-center">
          <UserPlus className="size-8 text-[#bbb]" aria-hidden />
          <p className="mt-4 text-sm text-[#666]">
            No open leads. New Build your quote intakes appear here until the
            agreement is signed.
          </p>
        </div>
      ) : null}
    </div>
  )
}