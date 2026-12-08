import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './lib/http'
import { notifyStudio } from './lib/notifyStudio'
import { insertSubmission, upsertClientProject } from './lib/studioDb'
import { isStudioBackendConfigured } from './lib/supabaseAdmin'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return
  if (!isStudioBackendConfigured()) return backendUnavailable(res)

  const body = req.body
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid body' })
  }

  const payload = body as Record<string, unknown>
  const variant =
    payload.variant === 'community' ? 'agreement_community' : 'agreement_commercial'

  const email = typeof payload.email === 'string' ? payload.email : ''
  const projectTitle =
    typeof payload.projectTitle === 'string' ? payload.projectTitle : ''
  const quoteTotal = Number(payload.quoteTotal)

  try {
    await insertSubmission({
      kind: variant,
      payload,
      clientEmail: email,
      projectTitle,
      quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : undefined,
    })

    if (variant === 'agreement_commercial' && email && projectTitle) {
      const depositDue = Number.isFinite(quoteTotal)
        ? Math.round(quoteTotal * 0.3 * 100) / 100
        : undefined
      await upsertClientProject({
        email,
        projectTitle,
        quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : 0,
        name: typeof payload.name === 'string' ? payload.name : undefined,
        phone: typeof payload.phone === 'string' ? payload.phone : undefined,
        businessName:
          typeof payload.businessName === 'string'
            ? payload.businessName
            : undefined,
        serviceType:
          typeof payload.serviceType === 'string'
            ? payload.serviceType
            : undefined,
        setupFee: Number(payload.setupFee) || undefined,
        depositDue,
        estimatedTimeline:
          typeof payload.estimatedTimeline === 'string'
            ? payload.estimatedTimeline
            : undefined,
        quoteLineItems: Array.isArray(payload.quoteLineItems)
          ? payload.quoteLineItems
          : [],
      })
    }

    await notifyStudio({
      subject: `Signed agreement — ${projectTitle || email}`,
      text: [
        `Variant: ${payload.variant ?? 'commercial'}`,
        `Signed by: ${payload.signedFullName ?? '—'}`,
        `Client: ${payload.name ?? '—'} <${email}>`,
        `Project: ${projectTitle}`,
        variant === 'agreement_commercial'
          ? `Quote: $${quoteTotal}`
          : `Org: ${payload.organizationName ?? '—'}`,
      ].join('\n'),
    })

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-agreement', error)
    return res.status(500).json({ error: 'Could not save agreement' })
  }
}