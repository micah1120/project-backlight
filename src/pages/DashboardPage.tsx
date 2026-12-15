import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  formatStudioUsd,
  studioCardClass,
} from '@/components/dashboard/dashboardUi'
import { ProjectStageIndicator } from '@/components/dashboard/ProjectStageIndicator'
import { useAuth } from '@/contexts/AuthContext'
import { bookStageFromPipelineProject } from '@/lib/bookMilestone'
import { fetchStudioDashboard } from '@/lib/studioDashboard'
import { cn } from '@/lib/utils'

function ProjectCardStatus({
  label,
  stage,
}: {
  label: string
  stage: 'pending' | 'in_progress' | 'completed'
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <ProjectStageIndicator stage={stage} />
      <span className="inline-block w-fit rounded-full bg-[#f0f0ee] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#555] uppercase">
        {label}
      </span>
    </div>
  )
}

export function DashboardPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const t = window.setTimeout(() => setQuery(searchInput.trim()), 280)
    return () => window.clearTimeout(t)
  }, [searchInput])

  const token = session?.access_token ?? ''

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['studio-dashboard', query],
    queryFn: () => fetchStudioDashboard(token, query),
    enabled: Boolean(token),
  })

  useEffect(() => {
    if (error instanceof Error && error.message === 'SESSION_EXPIRED') {
      navigate('/login', { replace: true, state: { from: '/dashboard/projects' } })
    }
  }, [error, navigate])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Operations
          </p>
          <h1 className="font-heading mt-1 text-3xl text-black sm:text-4xl">
            Projects
          </h1>
          <p className="mt-2 text-sm text-[#666]">
            Balances and milestones from Supabase and Stripe.
          </p>
        </div>
        <Link
          to="/login"
          className="text-xs font-semibold tracking-wide text-[#7a7a7a] uppercase underline underline-offset-4"
        >
          Studio login
        </Link>
      </header>

      <section
        id="stripe"
        className={cn(studioCardClass, 'mt-8 scroll-mt-8')}
      >
        <h2 className="font-display text-lg font-bold text-black">
          Stripe balance
        </h2>
        <p className="mt-1 text-sm text-[#666]">
          Connected account — USD
        </p>
        {isLoading ? (
          <p className="mt-4 text-sm text-[#999]">Loading…</p>
        ) : data?.stripe ? (
          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                Available
              </dt>
              <dd className="mt-1 font-display text-3xl font-bold text-black">
                {formatStudioUsd(data.stripe.availableUsd)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                Pending
              </dt>
              <dd className="mt-1 font-display text-3xl font-bold text-[#555]">
                {formatStudioUsd(data.stripe.pendingUsd)}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-4 text-sm text-[#999]">
            Add <code className="text-xs">STRIPE_SECRET_KEY</code> on Vercel to
            show balance here.
          </p>
        )}
      </section>

      <section className="mt-8">
        <label className="relative block">
          <span className="sr-only">Search clients</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#999]"
            aria-hidden
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, or project ID…"
            className="w-full rounded-2xl border border-[#e8e8e8] bg-white py-3.5 pr-4 pl-11 text-sm text-black shadow-[0_8px_28px_rgba(0,0,0,0.05)] outline-none placeholder:text-[#aaa] focus:border-black"
          />
        </label>
        {isFetching && !isLoading ? (
          <p className="mt-2 text-xs text-[#999]">Updating…</p>
        ) : null}
      </section>

      {isLoading ? (
        <p className="mt-8 text-sm text-[#666]">Loading clients…</p>
      ) : isError && !(error instanceof Error && error.message === 'SESSION_EXPIRED') ? (
        <InputError
          message={error instanceof Error ? error.message : undefined}
          onRetry={() => void refetch()}
        />
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {(data?.clients ?? []).map((client) => (
            <li key={client.id}>
              <Link
                to={`/dashboard/clients/${client.id}`}
                className={cn(
                  studioCardClass,
                  'block h-full transition-shadow hover:shadow-[0_16px_48px_rgba(0,0,0,0.09)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black',
                )}
              >
              <article>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <ProjectCardStatus
                    label={client.milestoneLabel}
                    stage={
                      client.milestoneStage ??
                      bookStageFromPipelineProject({
                        quoteTotal: client.quoteTotal,
                        amountPaid: client.amountPaid,
                        depositDue: client.depositDue,
                        signedAgreement: client.signedAgreement,
                        hasSignedAgreement: client.hasSignedAgreement,
                        pipelineStage: client.pipelineStage,
                        financialMilestone: client.milestone,
                      })
                    }
                  />
                  <span className="font-mono text-xs font-semibold text-black">
                    {client.id}
                  </span>
                </div>
                <h3 className="font-heading mt-4 text-xl text-black">
                  {client.projectTitle}
                </h3>
                {client.businessName ? (
                  <p className="mt-1 text-sm text-[#666]">{client.businessName}</p>
                ) : null}
                <dl className="mt-5 grid gap-3 text-sm">
                  <div>
                    <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                      Client
                    </dt>
                    <dd className="mt-0.5 text-black">{client.name}</dd>
                    <dd className="text-[#666]">{client.email}</dd>
                    <dd className="text-[#666]">{client.phone}</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-2 border-t border-[#eee] pt-4">
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                        Quote
                      </dt>
                      <dd className="mt-1 font-semibold text-black">
                        {formatStudioUsd(client.quoteTotal)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                        Paid
                      </dt>
                      <dd className="mt-1 font-semibold text-emerald-800">
                        {formatStudioUsd(client.amountPaid ?? 0)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
                        Owed
                      </dt>
                      <dd className="mt-1 font-semibold text-black">
                        {formatStudioUsd(client.amountOwed)}
                      </dd>
                    </div>
                  </div>
                </dl>
              </article>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!isLoading && !isError && data?.clients.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-[#ddd] bg-white/60 px-6 py-10 text-center text-sm text-[#666]">
          {query
            ? 'No clients match that search.'
            : 'No client projects in the database yet.'}
        </p>
      ) : null}
    </div>
  )
}

function InputError({
  message,
  onRetry,
}: {
  message?: string
  onRetry: () => void
}) {
  const backendHint =
    message?.startsWith('STUDIO_BACKEND:') ?? false
  const detail = backendHint
    ? message!.replace(/^STUDIO_BACKEND:\s*/, '')
    : message

  return (
    <div className={cn(studioCardClass, 'mt-8')}>
      <p className="text-sm text-red-800">
        {backendHint
          ? 'Local API is missing studio database config.'
          : 'Could not load dashboard data.'}
      </p>
      {detail && detail !== 'Could not load dashboard' ? (
        <p className="mt-2 text-sm text-[#666]">{detail}</p>
      ) : null}
      {backendHint ? (
        <p className="mt-2 text-xs leading-relaxed text-[#666]">
          For <code className="text-[11px]">npm run dev:api</code>, put{' '}
          <code className="text-[11px]">SUPABASE_URL</code> and{' '}
          <code className="text-[11px]">SUPABASE_SERVICE_ROLE_KEY</code> in{' '}
          <code className="text-[11px]">.env.local</code>, then restart. Or run{' '}
          <code className="text-[11px]">npm run dev:remote-api</code> to use the
          production API like before.
        </p>
      ) : null}
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 text-xs font-semibold tracking-wide text-black uppercase underline underline-offset-4"
      >
        Try again
      </button>
    </div>
  )
}