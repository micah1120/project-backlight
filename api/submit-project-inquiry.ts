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
  const quoteTotal = Number(payload.quoteTotal)

  try {
    await insertSubmission({
      kind: 'project_inquiry',
      payload,
      clientEmail: email,
      projectTitle:
        typeof payload.businessName === 'string' && payload.businessName
          ? String(payload.businessName)
          : typeof payload.name === 'string'
            ? String(payload.name)
            : undefined,
      quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : undefined,
    })

    const lines = Array.isArray(payload.quoteLineItems)
      ? payload.quoteLineItems
          .map((line) =>
            line &&
            typeof line === 'object' &&
            'label' in line &&
            'price' in line
              ? `${String((line as { label: string }).label)} ($${Number((line as { price: number }).price)})`
              : null,
          )
          .filter(Boolean)
      : []

    await notifyStudio({
      subject: `Project inquiry — ${payload.service ?? 'site'} — $${quoteTotal || '?'}`,
      text: [
        `New Start a project inquiry`,
        `Name: ${payload.name ?? '—'}`,
        `Email: ${email}`,
        `Phone: ${payload.phone ?? '—'}`,
        `Service: ${payload.service ?? '—'}`,
        `Quote: $${quoteTotal}`,
        `Deposit: $${payload.depositDue ?? '—'}`,
        `Timeline: ${payload.estimatedTimeline ?? '—'}`,
        lines.length ? `Line items: ${lines.join('; ')}` : '',
        `Call: ${payload.callDate ?? '—'} ${payload.callTime ?? ''}`,
      ]
        .filter(Boolean)
        .join('\n'),
    })

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-project-inquiry', error)
    return res.status(500).json({ error: 'Could not save inquiry' })
  }
}