import { PageBanner } from '@/components/layout/PageBanner'
import { useCommunityAgreement } from '@/components/layout/CommunityAgreement'
import { studioContact } from '@/data/studio'
import { usePageTitle } from '@/hooks/usePageTitle'

export function CommunityPage() {
  usePageTitle('Community')
  const { openCommunityAgreement } = useCommunityAgreement()

  return (
    <>
      <PageBanner
        eyebrow="Our mission"
        title="Giving back to our community"
        variant="inverse"
      />
      <section className="mx-auto max-w-3xl space-y-8 px-6 py-16 text-base leading-8 md:py-20">
        <p className="font-heading text-2xl leading-snug text-black md:text-3xl">
          Giving back to the community is a goal and a mission of Project
          Backlight.
        </p>
        <p>
          One way we keep that mission is by building free websites for
          nonprofit organizations whose work raises awareness or serves a clear
          public good.
        </p>
        <p className="rounded-lg border border-[#eee] bg-[#fafafa] px-5 py-4 text-sm leading-7 text-[#555]">
          <span className="font-semibold text-black">5% give-back:</span> On paid
          commercial work, five percent of each project is donated to a charity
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
            What we build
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
            Write to {studioContact.email} or use the contact form. Tell us the
            organization, the cause, and what the site needs to do. We review
            each note and reply with whether we can take it on.
          </p>
        </div>
        <button
          type="button"
          onClick={openCommunityAgreement}
          className="inline-block bg-black px-8 py-3 text-xs font-semibold tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#7a7a7a]"
        >
          I am ready to begin
        </button>
      </section>
    </>
  )
}
