import {
  Code2,
  Database,
  Gauge,
  Layers,
  type LucideIcon,
} from 'lucide-react'

import { pageSeo } from '@/config/seo'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useScrollSpyFade } from '@/hooks/useScrollSpyFade'
import { PageBanner } from '@/components/layout/PageBanner'
import { DeskReveal } from '@/components/about/DeskReveal'
import { IntegrationPartners } from '@/components/about/IntegrationPartners'

const stack: { name: string; role: string; why: string; icon: LucideIcon }[] = [
  {
    name: 'React & TypeScript',
    role: 'The application',
    why: 'Storefronts, catalogs, checkout, bookings, and your admin dashboard are written as application code. Types catch a broken change before it reaches you.',
    icon: Code2,
  },
  {
    name: 'Tailwind',
    role: 'The interface',
    why: 'Type, spacing, and layout live with the components. A design change does not mean installing a new theme.',
    icon: Layers,
  },
  {
    name: 'Supabase',
    role: 'The data',
    why: 'Pages, accounts, and the records behind the site sit in a database in your name. You are not renting pages inside someone else’s builder.',
    icon: Database,
  },
  {
    name: 'Vercel',
    role: 'The host',
    why: 'The site is served close to the visitor. A publish from the dashboard goes live without a plugin update or a hosting ticket.',
    icon: Gauge,
  },
]

export function AboutPage() {
  usePageTitle('How We Begin', pageSeo.about)
  const cardsRef = useScrollSpyFade<HTMLUListElement>()

  return (
    <>
      <PageBanner eyebrow="About" title="How We Begin" />
      <section className="bg-white px-6 pt-16 pb-2 md:pt-24 md:pb-3">
        <DeskReveal />
      </section>

      <section className="bg-white px-6 pt-2 pb-20 md:pt-3 md:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Getting started
          </p>
          <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            How we begin
          </h2>
          <p className="mt-5 text-base leading-8 text-[#444]">
            I start with a conversation—through the site inquiry, a scheduled
            call, or email—so I understand your business and what the site needs
            to do. You receive a written quote and agreement with scope, price,
            and timeline spelled out. When you sign and the project retainer is
            paid, your start date is held and work begins: structure and design
            first, then build, review, and launch. You work with me directly from
            that first message through handoff.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-5xl">
          <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            What we use
          </p>
          <h2 className="font-heading mt-3 text-center text-3xl text-black sm:text-4xl">
            The web stack
          </h2>
          <ul
            ref={cardsRef}
            className="mt-10 grid gap-6 sm:grid-cols-2"
          >
            {stack.map((item) => {
              const Icon = item.icon
              return (
                <li
                  key={item.name}
                  className="spy-fade rounded-2xl border border-[#eee] px-6 py-7"
                >
                  <Icon className="size-7 text-black" strokeWidth={1.5} aria-hidden />
                  <p className="mt-4 text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
                    {item.role}
                  </p>
                  <h3 className="font-heading mt-1 text-2xl text-black">{item.name}</h3>
                  <p className="mt-3 text-base leading-7 text-[#555]">{item.why}</p>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="mx-auto mt-14 max-w-2xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Connected work
          </p>
          <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            When APIs come in
          </h2>
          <p className="mt-5 text-base leading-8 text-[#444]">
            Brochure sites can stay pages and photos you edit yourself. Booking,
            checkout, alerts, or data from tools you already use run through
            APIs—your site asks another service to charge, reserve, or notify, then
            updates what the visitor sees. Those requests go from secure server
            routes, not from public page code.
          </p>
          <p className="mt-4 text-base leading-8 text-[#444]">
            I list which integrations a project needs in the quote, wire them in
            the build, and hand off with the accounts and docs so you know what
            runs where after launch.
          </p>
          <IntegrationPartners />
        </div>
      </section>
    </>
  )
}
