import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './lib/http'
import { notifyStudio } from './lib/notifyStudio'
import { insertSubmission } from './lib/studioDb'
import { isStudioBackendConfigured } from './lib/supabaseAdmin'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return
  if (!isStudioBackendConfigured()) return backendUnavailable(res)

  const body = req.body
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid body' })
  }

  const payload = body as Record<string, unknown>
  const email = typeof payload.email === 'string' ? payload.email : ''
  const quote =
    payload.quote &&
    typeof payload.quote === 'object' &&
    !Array.isArray(payload.quote)
      ? (payload.quote as Record<string, unknown>)
      : null
  const quoteTotal = quote ? Number(quote.quoteTotal) : undefined

  try {
    await insertSubmission({
      kind: 'schedule_call',
      payload,
      clientEmail: email,
      quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : undefined,
    })

    await notifyStudio({
      subject: `Schedule call — ${payload.service ?? 'site'} — ${email}`,
      text: [
        `Name: ${payload.name ?? '—'}`,
        `Email: ${email}`,
        `Service: ${payload.service ?? '—'}`,
        `When: ${payload.date ?? '—'} ${payload.time ?? ''}`,
        quote
          ? `Quote attached: $${quote.quoteTotal ?? '—'} (${quote.estimatedTimeline ?? '—'})`
          : 'No quote attached',
        '',
        `Message: ${payload.question ?? '—'}`,
      ].join('\n'),
    })

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-schedule-call', error)
    return res.status(500).json({ error: 'Could not save call request' })
  }
}