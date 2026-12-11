import type { VercelRequest, VercelResponse } from '@vercel/node'
import Stripe from 'stripe'

import { ensureLocalEnv, getStripe } from './lib/stripe'
import { notifyStudio } from './lib/notifyStudio'
import { recordStripePayment } from './lib/studioDb'

export const config = {
  api: {
    bodyParser: false,
  },
}

async function readRawBody(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks)
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  ensureLocalEnv()
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!secret) {
    return res.status(503).json({ error: 'Webhook not configured' })
  }

  const signature = req.headers['stripe-signature']
  if (!signature || typeof signature !== 'string') {
    return res.status(400).json({ error: 'Missing Stripe signature' })
  }

  let event: Stripe.Event
  try {
    const stripe = getStripe()
    const rawBody = await readRawBody(req)
    event = stripe.webhooks.constructEvent(rawBody, signature, secret)
  } catch (error) {
    console.error('[stripe] webhook signature', error)
    return res.status(400).json({ error: 'Invalid signature' })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    console.info('[stripe] payment completed', {
      sessionId: session.id,
      receiptId: session.client_reference_id,
      amount: session.amount_total,
      projectTitle: session.metadata?.projectTitle,
    })

    try {
      await recordStripePayment({
        stripeSessionId: session.id,
        receiptId: session.client_reference_id,
        amountCents: session.amount_total ?? null,
        currency: session.currency ?? 'usd',
        clientEmail:
          session.customer_details?.email ??
          session.customer_email ??
          session.metadata?.clientEmail,
        projectTitle: session.metadata?.projectTitle,
        metadata: {
          clientName: session.metadata?.clientName,
          paymentLabel: session.metadata?.paymentLabel,
        },
      })
    } catch (error) {
      console.error('[stripe] record payment', error)
    }

    const amount = (session.amount_total ?? 0) / 100
  const projectTitle = session.metadata?.projectTitle ?? 'project'
    await notifyStudio({
      subject: `Payment received — $${amount} — ${projectTitle}`,
      text: [
        `Stripe session: ${session.id}`,
        `Receipt: ${session.client_reference_id ?? '—'}`,
        `Amount: $${amount}`,
        `Project: ${projectTitle}`,
        `Client: ${session.metadata?.clientName ?? '—'}`,
        `Email: ${
          session.customer_details?.email ??
          session.customer_email ??
          '—'
        }`,
      ].join('\n'),
    })
  }

  return res.status(200).json({ received: true })
}