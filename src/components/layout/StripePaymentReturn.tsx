import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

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

/** Handles Stripe Checkout return on the home page (`?payment=success|cancelled`). */
export function StripePaymentReturn() {
  const { openPayment } = useMakePayment()
  const { showReceipt } = useTransactionReceipt()
  const [searchParams, setSearchParams] = useSearchParams()
  const handled = useRef(false)

  useEffect(() => {
    if (handled.current) return

    const payment = searchParams.get('payment')
    const sessionId = searchParams.get('session_id')

    const clearQuery = () => {
      setSearchParams({}, { replace: true })
    }

    if (payment === 'success' && sessionId) {
      handled.current = true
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
          handled.current = false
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

    if (payment === 'cancelled') {
      handled.current = true
      clearQuery()
      toast.message('Checkout cancelled — you can try again when ready.')
      openPayment()
    }
  }, [openPayment, searchParams, setSearchParams, showReceipt])

  return null
}