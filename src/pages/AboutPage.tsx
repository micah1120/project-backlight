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
    why: 'Bookings, checkout, and the screens around them are written as application code. Types catch a broken change before it reaches you.',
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
    text: 'A reservation, a payment, or a menu change happens on the site. A builder usually stops at the page and sends that job to another tool.',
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
            The process
          </p>
          <h2 className="font-heading mt-3 text-3xl text-black sm:text-4xl">
            How a site gets built
          </h2>
          <p className="mt-5 text-base leading-8 text-[#444]">
            I start with the work the site has to carry: bookings, payments,
            menus, and the pages you will change yourself. Those jobs become
            the screens, and I build them as one application with a dashboard
            for edits. I stay on the project until that release is live.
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
            to last, and built for you to manage: the booking, the payment, and
            the edit live in the same application. It is a long-term investment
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
