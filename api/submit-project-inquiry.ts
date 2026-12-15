import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http.js'
import { notifyStudio, publicSiteUrl, sendClientEmail } from './notifyStudio.js'
import { insertSubmission, upsertClientProject } from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

function formatLineItems(payload: Record<string, unknown>) {
  if (!Array.isArray(payload.quoteLineItems)) return []
  return payload.quoteLineItems
    .map((line) =>
      line &&
      typeof line === 'object' &&
      'label' in line &&
      'price' in line
        ? `  · ${String((line as { label: string }).label)} — $${Number(
            (line as { price: number }).price,
          ).toLocaleString()}`
        : null,
    )
    .filter(Boolean) as string[]
}

function inquirySummaryText(
  payload: Record<string, unknown>,
  savedId: string,
  options?: { forClient?: boolean },
) {
  const lines = formatLineItems(payload)
  const quoteTotal = Number(payload.quoteTotal)
  const service = payload.service ?? '—'
  const callWhen = [payload.callDate, payload.callTime].filter(Boolean).join(' ')

  const intro = options?.forClient
    ? [
        'Hi — thanks for building a quote with Project Backlight.',
        '',
        'We received your intake and service request. I will get back to you within the next 24 hours.',
        '',
      ]
    : ['New Build your quote intake', '']

  return [
    ...intro,
    `Project ID: ${savedId || '—'}`,
    `Service type: ${service}`,
    `Name: ${payload.name ?? '—'}`,
    `Email: ${payload.email ?? '—'}`,
    `Phone: ${payload.phone ?? '—'}`,
    payload.businessName ? `Business: ${payload.businessName}` : '',
    payload.region ? `Region: ${payload.region}` : '',
    Number.isFinite(quoteTotal)
      ? `Quote estimate: $${quoteTotal.toLocaleString()}`
      : '',
    payload.depositDue
      ? `Project retainer: $${Number(payload.depositDue).toLocaleString()}`
      : '',
    payload.estimatedTimeline
      ? `Estimated timeline: ${payload.estimatedTimeline}`
      : '',
    lines.length ? 'Line items:' : '',
    ...lines,
    callWhen ? `Requested call: ${callWhen}` : '',
    payload.comments ? `Notes: ${payload.comments}` : '',
    options?.forClient
      ? [
          '',
          'Save your project ID. You will use it to sign the agreement and make payments:',
          `${publicSiteUrl()}/agreement`,
          `${publicSiteUrl()}/payment`,
        ].join('\n')
      : '',
  ]
    .filter(Boolean)
    .join('\n')
}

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
  const clientProjectId =
    typeof payload.clientProjectId === 'string' ? payload.clientProjectId : ''
  const projectTitle =
    typeof payload.businessName === 'string' && payload.businessName.trim()
      ? payload.businessName.trim()
      : typeof payload.name === 'string'
        ? `${payload.name} — ${typeof payload.service === 'string' ? payload.service : 'site'}`
        : ''

  try {
    await insertSubmission({
      kind: 'project_inquiry',
      payload,
      clientEmail: email,
      projectTitle: projectTitle || undefined,
      quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : undefined,
    })

    let savedId = clientProjectId
    if (email && projectTitle) {
      const saved = await upsertClientProject({
        id: clientProjectId || undefined,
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
          typeof payload.service === 'string' ? payload.service : undefined,
        setupFee: Number(payload.setupFee) || undefined,
        depositDue: Number(payload.depositDue) || undefined,
        estimatedTimeline:
          typeof payload.estimatedTimeline === 'string'
            ? payload.estimatedTimeline
            : undefined,
        quoteLineItems: Array.isArray(payload.quoteLineItems)
          ? payload.quoteLineItems
          : [],
      })
      if ('id' in saved && saved.id) savedId = saved.id
    }

    const summaryForStudio = inquirySummaryText(payload, savedId)
    const summaryForClient = inquirySummaryText(payload, savedId, {
      forClient: true,
    })

    const callWhen = [payload.callDate, payload.callTime].filter(Boolean).join(' ')
    await notifyStudio({
      subject: callWhen
        ? `Quote intake + call — ${payload.service ?? 'site'} — ${email}`
        : `Quote intake — ${payload.service ?? 'site'} — $${quoteTotal || '?'}`,
      text: summaryForStudio,
    })

    if (email && savedId) {
      await sendClientEmail(email, {
        subject: `We received your quote request — ${savedId}`,
        text: summaryForClient,
      })
    }

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-project-inquiry', error)
    return res.status(500).json({ error: 'Could not save inquiry' })
  }
}