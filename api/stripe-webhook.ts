import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'

export const config = {
  api: {
    bodyParser: false,
  },
}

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

async function readRawBody(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks)
}

async function recordPayment(session: Stripe.Checkout.Session) {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.VITE_SUPABASE_URL?.trim() ||
    ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || ''
  if (!url || !key) return

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { error } = await supabase.from('studio_payments').upsert(
    {
      stripe_session_id: session.id,
      receipt_id: session.client_reference_id ?? null,
      amount_cents: session.amount_total ?? null,
      currency: session.currency ?? 'usd',
      client_email:
        session.customer_details?.email ??
        session.customer_email ??
        session.metadata?.clientEmail ??
        null,
      project_title: session.metadata?.projectTitle ?? null,
      metadata: {
        clientName: session.metadata?.clientName,
        paymentLabel: session.metadata?.paymentLabel,
      },
    },
    { onConflict: 'stripe_session_id' },
  )
  if (error) throw error
}

async function notifyStudio(subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const to =
    process.env.STUDIO_NOTIFY_EMAIL?.trim() || 'micah@projectbacklight.com'
  const from =
    process.env.STUDIO_EMAIL_FROM?.trim() ||
    'Project Backlight <onboarding@resend.dev>'

  if (!apiKey) {
    console.info('[studio-notify]', subject, text)
    return
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
    }),
  })

  if (!response.ok) {
    console.error('[studio-notify] resend error', response.status, await response.text())
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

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
      await recordPayment(session)
    } catch (error) {
      console.error('[stripe] record payment', error)
    }

    const amount = (session.amount_total ?? 0) / 100
    const projectTitle = session.metadata?.projectTitle ?? 'project'
    await notifyStudio(
      `Payment received — $${amount} — ${projectTitle}`,
      [
        `Stripe session: ${session.id}`,
        `Receipt: ${session.client_reference_id ?? '—'}`,
        `Amount: $${amount}`,
        `Project: ${projectTitle}`,
        `Client: ${session.metadata?.clientName ?? '—'}`,
        `Email: ${
          session.customer_details?.email ?? session.customer_email ?? '—'
        }`,
      ].join('\n'),
    )
  }

  return res.status(200).json({ received: true })
}
