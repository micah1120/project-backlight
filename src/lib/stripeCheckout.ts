export const PENDING_PAYMENT_KEY = 'projectbacklight-pending-payment'

export type PendingPayment = {
  receiptId: string
  name: string
  phone: string
  email: string
  projectTitle: string
  amount: number
  paymentLabel?: string
  projectId?: string
}

export function savePendingPayment(pending: PendingPayment) {
  sessionStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(pending))
}

export function loadPendingPayment(): PendingPayment | null {
  const raw = sessionStorage.getItem(PENDING_PAYMENT_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as PendingPayment
  } catch {
    return null
  }
}

export function clearPendingPayment() {
  sessionStorage.removeItem(PENDING_PAYMENT_KEY)
}

export class StripeCheckoutError extends Error {
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'StripeCheckoutError'
    this.status = status
  }
}

export async function startStripeCheckout(pending: PendingPayment) {
  savePendingPayment(pending)

  const response = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pending),
  })

  if (!response.ok) {
    let message = 'Could not open secure checkout.'
    try {
      const body = (await response.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      /* ignore */
    }
    throw new StripeCheckoutError(message, response.status)
  }

  const data = (await response.json()) as { url: string }
  if (!data.url) {
    throw new StripeCheckoutError('Checkout URL missing from server.')
  }

  window.location.assign(data.url)
}

export type VerifiedStripePayment = {
  paid: true
  sessionId: string
  receiptId: string | null
  amount: number
  email?: string | null
  name?: string
  phone?: string
  projectTitle?: string
}

export async function verifyStripeCheckoutSession(sessionId: string) {
  const response = await fetch('/api/verify-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
  })

  if (!response.ok) {
    throw new StripeCheckoutError('Payment could not be verified.', response.status)
  }

  return (await response.json()) as VerifiedStripePayment
}