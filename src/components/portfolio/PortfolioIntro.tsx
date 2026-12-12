import { Gauge, KeyRound, PenLine, Sparkles, type LucideIcon } from 'lucide-react'

import { PageBanner } from '@/components/layout/PageBanner'
import { CaseStudyStack } from '@/components/portfolio/CaseStudyStack'

const points: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: KeyRound,
    title: 'Yours to keep',
    text: 'Hosting, the database, and payments sit in accounts in your name. When the project is handed over, they stay with you.',
  },
  {
    icon: Sparkles,
    title: 'Built for the job',
    text: 'A booking, a payment, or a menu change happens on the site. A packaged builder usually stops at the page and sends that work somewhere else.',
  },
  {
    icon: PenLine,
    title: 'Simple to look after',
    text: 'Change a photo, an hour, or a page from a clear dashboard. A small edit does not turn into a rebuild.',
  },
  {
    icon: Gauge,
    title: 'Made to last',
    text: 'React and TypeScript keep the code clear. Tailwind keeps the design light. Supabase stores the data, and Vercel serves the site.',
  },
]

export function PortfolioIntro() {
  return (
    <>
      <PageBanner
        eyebrow="The portfolio"
        title="Built for you, run by you"
      />
      <section className="mx-auto max-w-5xl px-6 pt-10 pb-6 text-center md:pt-14 md:pb-8">
        <p className="mx-auto max-w-2xl text-base leading-8 text-[#444]">
          Each project below is a site we designed and shipped. It is a small web
          app: the pages you see, and the booking, payment, or editing behind
          them. One stack, so it stays fast and stays yours.
        </p>

        <CaseStudyStack className="mt-8" />

        <ul className="mt-14 grid gap-10 text-left sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8">
          {points.map((point) => {
            const Icon = point.icon
            return (
              <li key={point.title}>
                <span className="inline-flex size-11 items-center justify-center rounded-full bg-[#f4f4f4] text-black">
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                </span>
                <h2 className="font-heading mt-4 text-lg leading-snug text-black">
                  {point.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#555]">{point.text}</p>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}