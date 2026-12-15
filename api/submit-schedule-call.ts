import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http.js'
import { notifyStudio, sendClientEmail } from './notifyStudio.js'
import { scheduleCallSummaryText } from './scheduleCallSummary.js'
import { insertSubmission } from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return
  if (!isStudioBackendConfigured()) return backendUnavailable(res)

  const body = req.body
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid body' })
  }

  const payload = body as Record<string, unknown>
  const email = typeof payload.email === 'string' ? payload.email : ''
  const quoteTotal = (() => {
    const quote = payload.quote
    if (!quote || typeof quote !== 'object' || Array.isArray(quote)) return undefined
    const value = Number((quote as Record<string, unknown>).quoteTotal)
    return Number.isFinite(value) ? value : undefined
  })()

  try {
    await insertSubmission({
      kind: 'schedule_call',
      payload,
      clientEmail: email,
      quoteTotal,
    })

    const summaryForStudio = scheduleCallSummaryText(payload)
    const summaryForClient = scheduleCallSummaryText(payload, {
      forClient: true,
    })

    await notifyStudio({
      subject: `Schedule call — ${payload.service ?? 'site'} — ${email}`,
      text: summaryForStudio,
    })

    if (email.includes('@')) {
      await sendClientEmail(email, {
        subject: `We received your call request — ${payload.service ?? 'Project Backlight'}`,
        text: summaryForClient,
      })
    }

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-schedule-call', error)
    return res.status(500).json({ error: 'Could not save call request' })
  }
}