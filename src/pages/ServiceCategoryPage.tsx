import { ArrowLeft } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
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
import {
  IncludedFeatures,
  OptionalAddOns,
} from '@/components/project/ProjectQuotePanels'
import { ShopCommerceGuide } from '@/components/project/ShopCommerceGuide'
import { usePageTitle } from '@/hooks/usePageTitle'
import { getServiceKindBySlug, serviceSlugToType } from '@/lib/serviceSlugs'

export function ServiceCategoryPage() {
  const { slug = '' } = useParams()
  const kind = getServiceKindBySlug(slug)
  const type = kind ? serviceSlugToType(slug) : null
  const { openProject } = useStartProject()
  const [optionalAddOnIds, setOptionalAddOnIds] = useState<string[]>([])

  usePageTitle(kind?.title ?? 'Service')

  useEffect(() => {
    setOptionalAddOnIds([])
  }, [slug])

  const quote = useMemo(() => {
    if (!type) return null
    return buildProjectQuote(type, { optionalAddOnIds })
  }, [type, optionalAddOnIds])

  if (!kind || !type || !quote) {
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

  const bundle = getRecommendedBundle(type)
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
        beforeTitle={
          <Icon
            key={kind.title}
            className="icon-draw size-11 shrink-0 text-white sm:size-12"
            strokeWidth={1.5}
            aria-hidden
          />
        }
      />
      <section className="mx-auto max-w-3xl px-6 pt-3 pb-14 md:pt-6 md:pb-20">
        <p className="category-banner-subtext text-left text-base leading-8 text-[#444] md:text-center">
          {kind.text}
        </p>

        <div className="mt-8 rounded-xl border border-[#eee] bg-[#fafafa] px-5 py-5 md:mt-10">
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
            {formatUsd(PROJECT_SETUP_FEE)} setup
            {optionalAddOnIds.length > 0
              ? ` + ${formatUsd(
                  quote.projectSubtotal - packagePriceFor(type),
                )} selected upgrades`
              : null}{' '}
            · typical build {quote.timelineLabel}.
          </p>
          <p className="mt-3 text-sm font-medium leading-6 text-black">
            One all-in price — every package includes a page CMS, photo
            galleries, and the features below (booking, payments, and more for
            this type). No à la carte math to launch.
          </p>
          <p className="mt-5 text-[11px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
            Included in your package
          </p>
          <div className="mt-3">
            <IncludedFeatures service={type} />
          </div>
        </div>

        <OptionalAddOns
          service={type}
          selectedIds={optionalAddOnIds}
          onSelectedIdsChange={setOptionalAddOnIds}
        />

        {type === 'Shops' ? (
          <div className="mt-8">
            <ShopCommerceGuide />
          </div>
        ) : null}

        <div className="mt-10 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              openProject({ service: type, optionalAddOnIds })
            }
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
      <Link
        to="/services"
        aria-label="Back to services"
        className="service-back fixed bottom-4 left-4 z-30 flex size-12 items-center justify-center rounded-full border border-black/15 bg-white/75 text-black/55 shadow-[0_10px_28px_rgba(0,0,0,0.08)] backdrop-blur-sm sm:bottom-6 sm:left-6 sm:size-[3.25rem]"
      >
        <ArrowLeft className="size-5" strokeWidth={1.5} aria-hidden />
      </Link>
    </>
  )
}