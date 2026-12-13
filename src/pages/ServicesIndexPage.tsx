import { CalendarClock, Monitor, Users, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { PageBanner } from '@/components/layout/PageBanner'
import { IncludedFeatures } from '@/components/project/ProjectQuotePanels'
import {
  formatUsd,
  getServiceTier,
  PACKAGE_PRICE_BY_TIER,
  packagePriceFor,
  PROJECT_SETUP_FEE,
  type PriceTier,
} from '@/data/projectPricing'
import { serviceKinds } from '@/data/serviceKinds'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useScrollSpyFade } from '@/hooks/useScrollSpyFade'
import { serviceCategoryHref } from '@/lib/serviceSlugs'
import { cn } from '@/lib/utils'

const tierSummary: {
  id: PriceTier
  label: string
  detail: string
  icon: LucideIcon
}[] = [
  {
    id: 'presence',
    label: 'Presence',
    detail: 'Portfolio and trade sites',
    icon: Monitor,
  },
  {
    id: 'connected',
    label: 'Connected',
    detail: 'Practices, listings, and groups',
    icon: Users,
  },
  {
    id: 'operations',
    label: 'Operations',
    detail: 'Shops, food, and reservations',
    icon: CalendarClock,
  },
]

export function ServicesIndexPage() {
  usePageTitle('Services')
  const [activeTier, setActiveTier] = useState<PriceTier | null>(null)
  const cardsRef = useScrollSpyFade<HTMLUListElement>(200, activeTier)
  const visibleKinds = serviceKinds.filter(
    (kind) => !activeTier || getServiceTier(kind.title) === activeTier,
  )

  return (
    <>
      <PageBanner eyebrow="What I build" title="Find Your Package" />
      <section className="mx-auto max-w-6xl px-6 pt-12 pb-14 md:pt-16 md:pb-20">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-heading text-2xl text-black md:text-3xl">
            Development categories
          </h2>
          <p className="mt-2 text-base leading-7 text-[#444] md:text-lg">
            Which one do you fall under?
          </p>
        </div>
        <ul className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
          {tierSummary.map((tier) => {
            const Icon = tier.icon
            const selected = activeTier === tier.id
            return (
            <li key={tier.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  setActiveTier((current) =>
                    current === tier.id ? null : tier.id,
                  )
                }
                className={cn(
                  'w-full cursor-pointer rounded-xl border px-4 py-5 text-center transition-colors',
                  selected
                    ? 'border-black bg-black text-white'
                    : 'border-[#eee] bg-white text-black hover:border-black hover:bg-black hover:text-white',
                )}
              >
                <Icon
                  className="mx-auto size-5"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <p className="mt-3 text-[11px] font-semibold tracking-[0.16em] uppercase opacity-70">
                  {tier.label}
                </p>
                <p className="font-display mt-1 text-2xl font-bold">
                  {formatUsd(PACKAGE_PRICE_BY_TIER[tier.id] + PROJECT_SETUP_FEE)}
                </p>
                <p className="mt-1 text-xs leading-5 opacity-80">{tier.detail}</p>
              </button>
            </li>
            )
          })}
        </ul>
        <p className="mx-auto mt-8 max-w-2xl text-left text-base leading-8 text-[#444] md:text-center">
          Choose a business category that closely resembles who you and your
          business are. Each package includes the features listed on the card.
          Anything beyond that is quoted separately.
        </p>
        <ul
          ref={cardsRef}
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleKinds.map((kind) => {
            const Icon = kind.icon
            const tier = getServiceTier(kind.title)
            return (
              <li key={kind.title} className="spy-fade">
                <Link
                  to={serviceCategoryHref(kind.title)}
                  className="flex h-full flex-col rounded-2xl bg-white px-5 py-6 text-left shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_14px_36px_rgba(0,0,0,0.12)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Icon
                      className="size-8 text-[#111]"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                    <span className="text-[10px] font-semibold tracking-[0.14em] text-[#999] uppercase">
                      {tier}
                    </span>
                  </div>
                  <h2 className="font-display mt-4 text-lg font-bold text-black">
                    {kind.title}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-black">
                    {formatUsd(packagePriceFor(kind.title) + PROJECT_SETUP_FEE)}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#555]">
                    {kind.text}
                  </p>
                  <div className="mt-4 border-t border-[#eee] pt-4">
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#999] uppercase">
                      Included
                    </p>
                    <div className="mt-2">
                      <IncludedFeatures service={kind.title} variant="compact" />
                    </div>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
