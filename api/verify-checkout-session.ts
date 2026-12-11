import type { VercelRequest, VercelResponse } from '@vercel/node'
import Stripe from 'stripe'

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured')
  }
  const bare =
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
      ? key.slice(1, -1)
      : key
  return new Stripe(bare)
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const sessionId =
    req.body &&
    typeof req.body === 'object' &&
    typeof (req.body as { sessionId?: string }).sessionId === 'string'
      ? (req.body as { sessionId: string }).sessionId
      : null

  if (!sessionId) {
    return res.status(400).json({ error: 'Missing session id' })
  }

  try {
    const stripe = getStripe()
    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (session.payment_status !== 'paid') {
      return res.status(402).json({ error: 'Payment not completed' })
    }

    const amount =
      typeof session.amount_total === 'number' ? session.amount_total / 100 : 0

    return res.status(200).json({
      paid: true,
      sessionId: session.id,
      receiptId: session.client_reference_id ?? session.metadata?.receiptId,
      amount,
      email: session.customer_details?.email ?? session.customer_email,
      name: session.metadata?.clientName,
      phone: session.metadata?.clientPhone,
      projectTitle: session.metadata?.projectTitle,
    })
  } catch (error) {
    console.error('[stripe] verify-checkout-session', error)
    return res.status(500).json({ error: 'Could not verify payment' })
  }
}
