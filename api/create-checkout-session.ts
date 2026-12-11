import type { VercelRequest, VercelResponse } from '@vercel/node'

import { getSiteUrl, getStripe } from '../server/stripe'

type CheckoutBody = {
  name: string
  email: string
  phone: string
  projectTitle: string
  amount: number
  receiptId: string
  paymentLabel?: string
}

function parseBody(body: unknown): CheckoutBody | null {
  if (!body || typeof body !== 'object') return null
  const data = body as Record<string, unknown>
  const amount = Number(data.amount)
  if (
    typeof data.name !== 'string' ||
    typeof data.email !== 'string' ||
    typeof data.phone !== 'string' ||
    typeof data.projectTitle !== 'string' ||
    typeof data.receiptId !== 'string' ||
    !Number.isFinite(amount) ||
    amount < 0.5
  ) {
    return null
  }
  return {
    name: data.name.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    projectTitle: data.projectTitle.trim(),
    amount,
    receiptId: data.receiptId.trim(),
    paymentLabel:
      typeof data.paymentLabel === 'string'
        ? data.paymentLabel.trim()
        : 'Project payment',
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const payload = parseBody(req.body)
  if (!payload) {
    return res.status(400).json({ error: 'Invalid payment details' })
  }

  try {
    const stripe = getStripe()
    const origin =
      typeof req.headers.origin === 'string' ? req.headers.origin : undefined
    const siteUrl = getSiteUrl(origin)
    const amountCents = Math.round(payload.amount * 100)

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: payload.email,
      client_reference_id: payload.receiptId,
      metadata: {
        receiptId: payload.receiptId,
        clientName: payload.name,
        clientPhone: payload.phone,
        projectTitle: payload.projectTitle,
        paymentLabel: payload.paymentLabel ?? 'Project payment',
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: amountCents,
            product_data: {
              name: payload.paymentLabel ?? `Payment — ${payload.projectTitle}`,
              description: `Project: ${payload.projectTitle}`,
            },
          },
        },
      ],
      success_url: `${siteUrl}/payment?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/payment?status=cancelled`,
    })

    if (!session.url) {
      return res.status(500).json({ error: 'Checkout session missing URL' })
    }

    return res.status(200).json({ url: session.url, sessionId: session.id })
  } catch (error) {
    console.error('[stripe] create-checkout-session', error)
    return res.status(500).json({ error: 'Could not start checkout' })
  }
}