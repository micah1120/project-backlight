import { useEffect, useRef } from 'react'

import { useCommunityAgreement } from '@/components/layout/CommunityAgreement'
import { PageBanner } from '@/components/layout/PageBanner'
import { usePageTitle } from '@/hooks/usePageTitle'

export function CommunityAgreementPage() {
  usePageTitle('Community agreement')
  const { openCommunityAgreement, isOpen } = useCommunityAgreement()
  const opened = useRef(false)

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => {
      meta.remove()
    }
  }, [])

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
        variant="inverse"
      />
      <section className="mx-auto max-w-3xl space-y-6 px-6 py-16 text-base leading-8 md:py-20">
        <p>
          This agreement is for organizations we have already spoken with. We
          send this page after a discovery call, once the organization is
          confirmed.
        </p>
        {isOpen ? null : (
          <button
            type="button"
            onClick={openCommunityAgreement}
            className="inline-block bg-black px-8 py-3 text-xs font-semibold tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#7a7a7a]"
          >
            Review and sign
          </button>
        )}
      </section>
    </>
  )
}
