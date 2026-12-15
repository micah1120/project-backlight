import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import { formatStudioUsd, studioCardClass } from '@/components/dashboard/dashboardUi'
import { useAuth } from '@/contexts/AuthContext'
import { fetchStudioDashboard } from '@/lib/studioDashboard'
import { cn } from '@/lib/utils'

export function StripeDashboardPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const token = session?.access_token ?? ''

  const { data, isLoading, error } = useQuery({
    queryKey: ['studio-dashboard', ''],
    queryFn: () => fetchStudioDashboard(token, ''),
    enabled: Boolean(token),
  })

  useEffect(() => {
    if (error instanceof Error && error.message === 'SESSION_EXPIRED') {
      navigate('/login', { replace: true, state: { from: '/dashboard/stripe' } })
    }
  }, [error, navigate])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      <header>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
          Payouts
        </p>
        <h1 className="font-heading mt-1 text-3xl text-black sm:text-4xl">
          Stripe
        </h1>
        <p className="mt-2 text-sm text-[#666]">
          Connected account balance from Stripe.
        </p>
      </header>

      <section className={cn(studioCardClass, 'mt-8')}>
        <h2 className="font-display text-lg font-bold text-black">
          Account balance
        </h2>
        <p className="mt-1 text-sm text-[#666]">USD</p>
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
    </div>
  )
}