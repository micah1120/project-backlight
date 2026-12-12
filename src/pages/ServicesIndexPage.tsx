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

const tierSummary: { id: PriceTier; label: string; detail: string }[] = [
  {
    id: 'presence',
    label: 'Presence',
    detail: 'Portfolio and trade sites',
  },
  {
    id: 'connected',
    label: 'Connected',
    detail: 'Practices, listings, and groups',
  },
  {
    id: 'operations',
    label: 'Operations',
    detail: 'Shops, food, and reservations',
  },
]

export function ServicesIndexPage() {
  usePageTitle('Services')
  const cardsRef = useScrollSpyFade<HTMLUListElement>()

  return (
    <>
      <PageBanner
        eyebrow="What we build"
        title="Website categories"
        variant="default"
        compact
        align="start"
      />
      <section className="mx-auto max-w-6xl px-6 pt-6 pb-14 md:pb-20">
        <p className="mx-auto max-w-2xl text-left text-base leading-8 text-[#444] md:text-center">
          Pick the type closest to your work. Each package includes the
          features listed on the card. Anything beyond that is quoted
          separately.
        </p>
        <ul className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
          {tierSummary.map((tier) => (
            <li
              key={tier.id}
              className="rounded-xl border border-[#eee] bg-white px-4 py-4 text-center"
            >
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                {tier.label}
              </p>
              <p className="font-display mt-1 text-2xl font-bold text-black">
                {formatUsd(PACKAGE_PRICE_BY_TIER[tier.id] + PROJECT_SETUP_FEE)}
              </p>
              <p className="mt-1 text-xs leading-5 text-[#666]">{tier.detail}</p>
            </li>
          ))}
        </ul>
        <ul
          ref={cardsRef}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {serviceKinds.map((kind) => {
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
