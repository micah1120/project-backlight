import { Link, useParams } from 'react-router-dom'

import { PageBanner } from '@/components/layout/PageBanner'
import { useStartProject } from '@/components/layout/StartProject'
import {
  buildProjectQuote,
  formatUsd,
  getRecommendedBundle,
  getServiceTier,
  packagePriceFor,
  PROJECT_SETUP_FEE,
} from '@/data/projectPricing'
import { IncludedFeatures } from '@/components/project/ProjectQuotePanels'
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
        staggerTitle
        variant="default"
        align="start"
        beforeTitle={
          <Icon
            key={kind.title}
            className="icon-draw size-10 shrink-0 text-black"
            strokeWidth={1.5}
            aria-hidden
          />
        }
      />
      <section className="mx-auto max-w-3xl px-6 pt-3 pb-14 md:pt-6 md:pb-20">
        <p className="text-left text-base leading-8 text-[#444] md:text-center">
          {kind.text}
        </p>

        <div className="mt-8 rounded-xl border border-[#eee] bg-[#fafafa] px-5 py-5 md:mt-[75px]">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
            {tierLabel} · {kind.title}
          </p>
          <h2 className="font-display mt-2 text-xl font-bold text-black">
            {bundle.name}
          </h2>
          <p className="mt-2 text-sm leading-7 text-[#555]">{bundle.tagline}</p>
          <p className="font-display mt-4 text-3xl font-bold text-black">
            {formatUsd(quote.total)}
          </p>
          <p className="mt-1 text-sm text-[#666]">
            {formatUsd(packagePriceFor(type))} website +{' '}
            {formatUsd(PROJECT_SETUP_FEE)} setup · typical build{' '}
            {quote.timelineLabel}.
          </p>
          <p className="mt-5 text-[11px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
            Included
          </p>
          <div className="mt-3">
            <IncludedFeatures service={type} />
          </div>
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