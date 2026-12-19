import { Handshake } from 'lucide-react'

import { useCommunityInquiry } from '@/components/layout/CommunityInquiry'
import { PageBanner } from '@/components/layout/PageBanner'
import { studioContact } from '@/data/studio'
import { usePageTitle } from '@/hooks/usePageTitle'
import { jumboButtonClassName } from '@/lib/jumboButton'

export function CommunityPage() {
  usePageTitle('Community', {
    description:
      'Two percent of every paid project goes to a charity you choose. Qualifying nonprofits can get a site at no cost.',
  })
  const { openCommunityInquiry } = useCommunityInquiry()

  return (
    <>
      <PageBanner
        eyebrow="My mission"
        title="Our Community"
        beforeTitle={
          <Handshake
            className="icon-draw size-11 shrink-0 text-white sm:size-12"
            strokeWidth={1.5}
            aria-hidden
          />
        }
      />
      <section className="mx-auto max-w-3xl space-y-8 px-6 py-16 text-base leading-8 md:py-20">
        <figure className="overflow-hidden rounded-2xl shadow-[0_14px_40px_rgba(0,0,0,0.1)]">
          <img
            src="/community/mission.jpg?v=15"
            alt="Friends and neighbors relaxing together on a grassy hillside at sunset"
            className="aspect-[16/10] w-full object-cover object-center"
            width={1200}
            height={750}
            loading="eager"
          />
        </figure>
        <p className="font-heading text-2xl leading-snug text-black md:text-3xl">
          Giving back to the community is a goal and a mission of Project
          Backlight.
        </p>
        <p>
          One way I keep that mission is by providing free websites for
          nonprofit organizations whose work raises awareness or serves a clear
          public good.
        </p>
        <p className="rounded-lg border border-[#eee] bg-[#fafafa] px-5 py-4 text-sm leading-7 text-[#555]">
          <span className="font-semibold text-black">2% give-back:</span> On paid
          commercial work, two percent of each project is donated to a charity
          or cause you choose — in addition to this free nonprofit offering.
        </p>
        <div>
          <h2 className="font-display text-lg font-bold text-black">
            Who this is for
          </h2>
          <p className="mt-3">
            Registered nonprofits, and community groups organized around a
            cause, that need a site people can find, read, and act on. The work
            should be about awareness, education, or direct help — not a
            commercial product.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-black">
            What I build
          </h2>
          <p className="mt-3">
            A free React site of 3 to 5 pages, with a simple editor so staff can
            update copy, photos, and posts after launch.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>Home</li>
            <li>About</li>
            <li>Events, news, or a blog</li>
            <li>Contact, with a contact form</li>
            <li>Donations, if the organization wants them</li>
          </ul>
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-black">
            How to ask
          </h2>
          <p className="mt-3">
            Request a discovery call. Tell me the organization, the cause, and
            what the site needs to do, then pick a time. That conversation is
            how I confirm the organization is a real nonprofit or community
            group.
          </p>
          <p className="mt-3">
            If it qualifies, I email the agreement to review and sign. That
            link is not posted here — I send it after the call. You can also
            write {studioContact.email}.
          </p>
        </div>
        <button
          type="button"
          onClick={openCommunityInquiry}
          className={jumboButtonClassName()}
        >
          Request a discovery call
        </button>
      </section>
    </>
  )
}
