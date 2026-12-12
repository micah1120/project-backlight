import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http'
import { notifyStudio, publicSiteUrl, sendClientEmail } from './notifyStudio'
import { insertSubmission, upsertClientProject } from './studioDb'
import { isStudioBackendConfigured } from './supabaseAdmin'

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
        `Project ID: ${savedId || '—'}`,
        `Name: ${payload.name ?? '—'}`,
        `Email: ${email}`,
        `Phone: ${payload.phone ?? '—'}`,
        `Service: ${payload.service ?? '—'}`,
        `Quote: $${quoteTotal}`,
        `Project retainer: $${payload.depositDue ?? '—'}`,
        `Timeline: ${payload.estimatedTimeline ?? '—'}`,
        lines.length ? `Line items: ${lines.join('; ')}` : '',
        `Call: ${payload.callDate ?? '—'} ${payload.callTime ?? ''}`,
      ]
        .filter(Boolean)
        .join('\n'),
    })

    if (email && savedId) {
      const site = publicSiteUrl()
      await sendClientEmail(email, {
        subject: `Your project ID — ${savedId}`,
        text: [
          `Your Project Backlight project ID is ${savedId}.`,
          '',
          'Save this ID. It is how you open your project to sign the agreement and make a payment. It does not show anyone else’s records.',
          '',
          `Sign the agreement: ${site}/agreement`,
          `Make a payment: ${site}/payment`,
        ].join('\n'),
      })
    }

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-project-inquiry', error)
    return res.status(500).json({ error: 'Could not save inquiry' })
  }
}