import { useEffect, useRef, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { useMakePayment } from '@/components/layout/MakePayment'
import { useTransactionReceipt } from '@/components/layout/TransactionReceipt'
import { rememberProjectPayment } from '@/lib/clientProjectsDb'
import { createReceiptId } from '@/lib/receipts'
import {
  StripeCheckoutError,
  clearPendingPayment,
  loadPendingPayment,
  verifyStripeCheckoutSession,
} from '@/lib/stripeCheckout'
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
  const { showReceipt } = useTransactionReceipt()
  const [searchParams, setSearchParams] = useSearchParams()
  const flowStarted = useRef(false)

  useEffect(() => {
    if (flowStarted.current) return

    const status = searchParams.get('status')
    const sessionId = searchParams.get('session_id')

    const clearQuery = () => {
      setSearchParams({}, { replace: true })
    }

    if (status === 'success' && sessionId) {
      flowStarted.current = true
      void (async () => {
        try {
          const verified = await verifyStripeCheckoutSession(sessionId)
          const pending = loadPendingPayment()
          if (pending?.projectId) {
            rememberProjectPayment(
              pending.projectId,
              verified.amount || pending.amount || 0,
            )
          }
          showReceipt({
            data: {
              kind: 'payment',
              receiptId:
                verified.receiptId ??
                pending?.receiptId ??
                createReceiptId('payment'),
              issuedAt: new Date().toISOString(),
              name: pending?.name ?? verified.name ?? '',
              phone: pending?.phone ?? verified.phone ?? '',
              email: pending?.email ?? verified.email ?? '',
              projectTitle:
                pending?.projectTitle ?? verified.projectTitle ?? '',
              amount: verified.amount || pending?.amount || 0,
              stripeSessionId: verified.sessionId,
              paymentStatus: 'Paid via Stripe Checkout',
            },
          })
          clearPendingPayment()
          toast.success('Payment received')
        } catch (error) {
          const message =
            error instanceof StripeCheckoutError
              ? error.message
              : 'Payment could not be confirmed.'
          toast.error(message)
          openPayment()
        } finally {
          clearQuery()
        }
      })()
      return
    }

    if (status === 'cancelled') {
      flowStarted.current = true
      clearQuery()
      toast.message('Checkout cancelled — you can try again when ready.')
      openPayment()
      return
    }

    flowStarted.current = true
    openPayment()
  }, [openPayment, searchParams, setSearchParams, showReceipt])

  return null
}

export function AgreementPage() {
  usePageTitle('Sign an agreement')
  const { openAgreementLookup } = useClientAgreement()
  const opened = useRef(false)

  useEffect(() => {
    if (opened.current) return
    opened.current = true
    openAgreementLookup()
  }, [openAgreementLookup])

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