import { Link, useParams } from 'react-router-dom'

import { PageBanner } from '@/components/layout/PageBanner'
import { useStartProject } from '@/components/layout/StartProject'
import {
  BASE_PACKAGE_PRICE,
  bundleAddOnTotal,
  formatUsd,
  getRecommendedBundle,
} from '@/data/projectPricing'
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
  const bundleTotal =
    BASE_PACKAGE_PRICE + bundleAddOnTotal(type, bundle.addOnIds)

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
            Popular starting point
          </p>
          <h2 className="font-display mt-2 text-xl font-bold text-black">
            {bundle.name}
          </h2>
          <p className="mt-2 text-sm leading-7 text-[#555]">{bundle.tagline}</p>
          <p className="mt-4 text-sm text-[#666]">
            From about{' '}
            <span className="font-semibold text-black">
              {formatUsd(bundleTotal)}
            </span>{' '}
            with our recommended bundle (custom quote in Start a project).
          </p>
        </div>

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