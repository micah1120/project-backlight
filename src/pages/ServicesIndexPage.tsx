import { Link } from 'react-router-dom'

import { PageBanner } from '@/components/layout/PageBanner'
import {
  formatUsd,
  PACKAGE_PRICE_BY_TIER,
  packagePriceFor,
  PROJECT_SETUP_FEE,
} from '@/data/projectPricing'
import { serviceKinds } from '@/data/serviceKinds'
import { usePageTitle } from '@/hooks/usePageTitle'
import { serviceCategoryHref } from '@/lib/serviceSlugs'

export function ServicesIndexPage() {
  usePageTitle('Services')

  return (
    <>
      <PageBanner
        eyebrow="What we build"
        title="Website categories"
        variant="default"
      />
      <section className="mx-auto max-w-6xl px-6 py-14 md:py-20">
        <p className="mx-auto max-w-2xl text-center text-base leading-8 text-[#444]">
          Pick the type of business closest to yours. A portfolio or trade site
          starts at {formatUsd(PACKAGE_PRICE_BY_TIER.presence)} +{' '}
          {formatUsd(PROJECT_SETUP_FEE)} setup. Practices and listings are{' '}
          {formatUsd(PACKAGE_PRICE_BY_TIER.connected)}. Ordering, shops, and
          reservations are {formatUsd(PACKAGE_PRICE_BY_TIER.operations)}. The
          setup fee is the same on every project. Work outside that package is
          quoted separately and may cost more when the build is more complex.
        </p>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {serviceKinds.map((kind) => {
            const Icon = kind.icon
            return (
              <li key={kind.title}>
                <Link
                  to={serviceCategoryHref(kind.title)}
                  className="block h-full rounded-2xl bg-white px-5 py-6 text-left shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[0_14px_36px_rgba(0,0,0,0.12)]"
                >
                  <Icon
                    className="size-8 text-[#111]"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                  <h2 className="font-display mt-4 text-lg font-bold text-black">
                    {kind.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#555]">
                    {kind.text}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-black">
                    {formatUsd(packagePriceFor(kind.title))} +{' '}
                    {formatUsd(PROJECT_SETUP_FEE)} setup
                  </p>
                  <span className="mt-4 inline-block text-[11px] font-semibold tracking-[0.14em] text-black uppercase underline underline-offset-4">
                    View category
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}