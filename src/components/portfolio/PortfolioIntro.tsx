import { PageBanner } from '@/components/layout/PageBanner'

export function PortfolioIntro() {
  return (
    <>
      <PageBanner eyebrow="Portfolio" title="Clients" />
      <section className="mx-auto max-w-2xl px-6 pt-10 pb-2 text-center md:pt-14">
        <h2 className="font-heading text-2xl text-black md:text-3xl">
          Selected work
        </h2>
        <p className="mt-4 text-base leading-8 text-[#444]">
          A few sites made for people who were already doing the work. The
          pages are what a visitor meets first, and the rest of the job stays
          close by.
        </p>
      </section>
    </>
  )
}
