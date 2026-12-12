import { Link, useParams } from 'react-router-dom'

import { PageBanner } from '@/components/layout/PageBanner'
import { useStartProject } from '@/components/layout/StartProject'
import {
  buildProjectQuote,
  formatUsd,
  getIncludedAddOns,
  getRecommendedBundle,
  getServiceTier,
  packagePriceFor,
  PROJECT_SETUP_FEE,
} from '@/data/projectPricing'
import { PackageSideNotes } from '@/components/project/ProjectQuotePanels'
import { ShopCommerceGuide } from '@/components/project/ShopCommerceGuide'
import { usePageTitle } from '@/hooks/usePageTitle'
import { getServiceKindBySlug, serviceSlugToType } from '@/lib/serviceSlugs'

export function ServiceCategoryPage() {
  const { slug = '' } = useParams()
  const kind = getServiceKindBySlug(slug)
  const { openProject } = useStartProject()

  usePageTitle(kind?.title ?? 'Service')

  if (!kind) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-heading text-3xl text-black">Not found</h1>
        <p className="mt-4 text-sm leading-7">
          That category does not exist. Browse all types on the{' '}
          <Link to="/services" className="underline underline-offset-4">
            services page
          </Link>
          .
        </p>
      </section>
    )
  }

  const type = serviceSlugToType(slug)!
  const bundle = getRecommendedBundle(type)
  const included = getIncludedAddOns(type)
  const quote = buildProjectQuote(type)
  const tierLabel = {
    presence: 'Presence package',
    connected: 'Connected package',
    operations: 'Operations package',
  }[getServiceTier(type)]

  const Icon = kind.icon

  return (
    <>
      <PageBanner
        eyebrow="Website category"
        title={kind.title}
        variant="default"
      />
      <section className="mx-auto max-w-3xl px-6 py-14 md:py-20">
        <Icon className="size-10 text-black" strokeWidth={1.5} aria-hidden />
        <p className="mt-6 text-base leading-8 text-[#444]">{kind.text}</p>

        <div className="mt-10 rounded-xl border border-[#eee] bg-[#fafafa] px-5 py-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
            {tierLabel} · {kind.title}
          </p>
          <h2 className="font-display mt-2 text-xl font-bold text-black">
            {bundle.name}
          </h2>
          <p className="mt-2 text-sm leading-7 text-[#555]">{bundle.tagline}</p>
          <p className="mt-4 text-sm text-[#666]">
            <span className="font-semibold text-black">
              {formatUsd(packagePriceFor(type))}
            </span>{' '}
            website +{' '}
            <span className="font-semibold text-black">
              {formatUsd(PROJECT_SETUP_FEE)}
            </span>{' '}
            setup ·{' '}
            <span className="font-semibold text-black">
              {formatUsd(quote.total)}
            </span>{' '}
            total · typical build {quote.timelineLabel}.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-[#444]">
            {included.map((item) => (
              <li key={item.id} className="flex gap-2">
                <span className="text-black" aria-hidden>
                  ·
                </span>
                <span>
                  <span className="font-medium text-black">{item.label}</span>
                  {' — '}
                  {item.description}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-6 text-[#666]">
            Requests outside this package are quoted separately and may cost
            more when the build is more complex.
          </p>
          <PackageSideNotes service={type} align="left" />
        </div>

        {type === 'Shops' ? (
          <div className="mt-8">
            <ShopCommerceGuide />
          </div>
        ) : null}

        <div className="mt-10 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => openProject({ service: type })}
            className="bg-black px-5 py-3 text-[11px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#7a7a7a]"
          >
            Start a project
          </button>
          <Link
            to="/quiz"
            className="border border-black px-5 py-3 text-[11px] font-semibold tracking-[0.14em] text-black uppercase hover:bg-[#fafafa]"
          >
            Take the quiz
          </Link>
          <Link
            to="/contact"
            className="px-5 py-3 text-[11px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase underline underline-offset-4 hover:text-black"
          >
            Contact
          </Link>
        </div>
      </section>
    </>
  )
}