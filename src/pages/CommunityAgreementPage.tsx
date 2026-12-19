import { useEffect, useRef } from 'react'

import { useCommunityAgreement } from '@/components/layout/CommunityAgreement'
import { PageBanner } from '@/components/layout/PageBanner'
import { usePageTitle } from '@/hooks/usePageTitle'
import { jumboButtonClassName } from '@/lib/jumboButton'

export function CommunityAgreementPage() {
  usePageTitle('Community agreement', {
    description: 'Sign the community agreement for a Project Backlight site.',
    noindex: true,
  })
  const { openCommunityAgreement, isOpen } = useCommunityAgreement()
  const opened = useRef(false)

  useEffect(() => {
    if (opened.current) return
    opened.current = true
    openCommunityAgreement()
  }, [openCommunityAgreement])

  return (
    <>
      <PageBanner
        eyebrow="Community program"
        title="Community website agreement"
      />
      <section className="mx-auto max-w-3xl space-y-6 px-6 py-16 text-base leading-8 md:py-20">
        <p>
          This agreement is for organizations I have already spoken with. I
          send this page after a discovery call, once the organization is
          confirmed.
        </p>
        {isOpen ? null : (
          <button
            type="button"
            onClick={openCommunityAgreement}
            className={jumboButtonClassName()}
          >
            Review and sign
          </button>
        )}
      </section>
    </>
  )
}
