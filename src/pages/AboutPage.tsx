import {
  Code2,
  Database,
  Gauge,
  KeyRound,
  Layers,
  PenLine,
  type LucideIcon,
} from 'lucide-react'

import { usePageTitle } from '@/hooks/usePageTitle'
import { useScrollSpyFade } from '@/hooks/useScrollSpyFade'
import { PageBanner } from '@/components/layout/PageBanner'
import { DeskReveal } from '@/components/about/DeskReveal'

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

const reasons: { title: string; text: string; icon: LucideIcon }[] = [
  {
    title: 'The work stays in the product',
    text: 'A product update, reservation, checkout, or page edit happens on your site and in your dashboard. A builder usually stops at the page and sends that job to another tool.',
    icon: PenLine,
  },
  {
    title: 'The accounts are yours',
    text: 'Hosting, the database, and payments are in your name. When the project is handed over, you are not locked into my subscription.',
    icon: KeyRound,
  },
  {
    title: 'It holds up',
    text: 'One stack, written for this business. No plugin pile, and no template you replace when the work outgrows it.',
    icon: Gauge,
  },
]

export function AboutPage() {
  usePageTitle('The Studio')
  const cardsRef = useScrollSpyFade<HTMLUListElement>()

  return (
    <>
      <PageBanner eyebrow="About" title="The Studio" />
      <section className="bg-white px-6 pt-16 pb-2 md:pt-24 md:pb-3">
        <DeskReveal />
      </section>

      <section className="bg-white px-6 pt-2 pb-20 md:pt-3 md:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Getting started
          </p>
          <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            How I begin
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
            The web stack
          </p>
          <h2 className="font-heading mt-3 text-center text-3xl text-black sm:text-4xl">
            Why I use it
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

        <div className="mx-auto mt-14 max-w-3xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Connected work
          </p>
          <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            When APIs come in
          </h2>
          <p className="mt-5 text-base leading-8 text-[#444]">
            A brochure site can stay pages and photos you edit yourself. When you
            need online booking, Stripe checkout, email alerts, or data pulled
            from another tool you already use, the site talks to those services
            through APIs—simple, documented ways for one piece of software to
            ask another for information or to complete a job.
          </p>
          <p className="mt-4 text-base leading-8 text-[#444]">
            Someone taps Pay or Book on your site; your application sends a secure
            request to the provider (often from a server route, not from the
            visitor&apos;s browser); the provider charges the card, holds the slot,
            or sends the message; your site gets a yes or no back and updates what
            the visitor sees. Keys and secrets live in your hosting environment, not
            in public page code. I scope which APIs a project needs in the quote,
            wire them during the build, and hand off with the accounts and docs so
            you know what runs where after launch.
          </p>
        </div>

        <div className="mx-auto mt-16 max-w-3xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
            Not a website builder
          </p>
          <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            Not WordPress, Wix, or GoDaddy
          </h2>
          <p className="mt-5 text-base leading-8 text-[#444]">
            This is not an outdated WordPress site, and it is not a generic
            Wix or GoDaddy website builder. Those tools publish a template and
            then attach the real work somewhere else. This is a website built
            to last, and built for you to manage: the catalog, the storefront,
            the booking, the payment, and the content edit live in the same
            application—with an admin login and dashboard meant for you. It is a
            long-term investment
            in yourself and your business.
          </p>
        </div>
        <ul className="mx-auto mt-10 grid max-w-5xl gap-8 md:grid-cols-3">
          {reasons.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.title} className="text-center md:text-left">
                <Icon className="mx-auto size-6 text-black md:mx-0" strokeWidth={1.5} aria-hidden />
                <h3 className="font-heading mt-4 text-xl text-black">{item.title}</h3>
                <p className="mt-2 text-base leading-7 text-[#555]">{item.text}</p>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
