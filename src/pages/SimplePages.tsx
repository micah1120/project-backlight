import { useEffect, useRef, type ReactNode } from 'react'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { useMakePayment } from '@/components/layout/MakePayment'
import { PageBanner } from '@/components/layout/PageBanner'
import { studioContact } from '@/data/studio'
import { usePageTitle } from '@/hooks/usePageTitle'

function PlainPage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  usePageTitle(title)
  return (
    <>
      <PageBanner eyebrow="Project Backlight" title={title} />
      <div className="mx-auto max-w-3xl space-y-4 px-6 pb-20 text-base leading-8">
        {children}
      </div>
    </>
  )
}

export function TermsPage() {
  return (
    <PlainPage title="Term & Condition">
      <p>
        Project scope, schedule, and fees are confirmed in a written agreement
        before design or development begins. Work outside that agreement is
        estimated again before it starts.
      </p>
      <p>
        Sites, apps, and design files produced for a client transfer as
        described in that agreement. Work shown here is presented as studio
        examples.
      </p>
    </PlainPage>
  )
}

export function PolicyPage() {
  return (
    <PlainPage title="Policy">
      <p>
        Messages sent through the contact form are used only to reply to that
        inquiry. We do not sell contact details or add addresses to a mailing
        list unless you ask to be included.
      </p>
    </PlainPage>
  )
}

export function PaymentPage() {
  usePageTitle('Make a payment')
  const { openPayment } = useMakePayment()
  const opened = useRef(false)

  useEffect(() => {
    if (opened.current) return
    opened.current = true
    openPayment()
  }, [openPayment])

  return null
}

export function AgreementPage() {
  usePageTitle('Sign an agreement')
  const { openAgreement } = useClientAgreement()
  const opened = useRef(false)

  useEffect(() => {
    if (opened.current) return
    opened.current = true
    openAgreement()
  }, [openAgreement])

  return null
}

export function MapPage() {
  return (
    <PlainPage title="Map">
      <p>{studioContact.address}</p>
      <p>
        Studio visits are by appointment. Write to {studioContact.email} and we
        will confirm a time.
      </p>
    </PlainPage>
  )
}