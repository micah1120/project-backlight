import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http.js'
import { quoteIntakeReceiptFromPayload } from './inquiryReceiptData.js'
import { notifyStudio, publicSiteUrl, sendClientEmail } from './notifyStudio.js'
import { renderReceiptEmailHtml } from '../src/lib/receiptDocumentHtml.js'
import { receiptPdfBase64, receiptPdfFilename } from './receiptPdf.js'
import type { EmailAttachment } from './notifyStudio.js'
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
    payload.instagramHandle
      ? `Instagram: @${String(payload.instagramHandle).replace(/^@/, '')}`
      : '',
    payload.profileLine ? `Profile line: ${String(payload.profileLine)}` : '',
    Array.isArray(payload.webpageIncludes) && payload.webpageIncludes.length
      ? `Website consists of: ${payload.webpageIncludes
          .filter((item) => typeof item === 'string')
          .join(', ')}`
      : '',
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
    payload.comments &&
    !(Array.isArray(payload.webpageIncludes) && payload.webpageIncludes.length)
      ? `Notes: ${payload.comments}`
      : '',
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

async function sendProjectInquiryNotifications(input: {
  payload: Record<string, unknown>
  email: string
  savedId: string
  titleForRow: string
  quoteTotal: number
}) {
  const { payload, email, savedId, titleForRow, quoteTotal } = input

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

  if (!email.includes('@') || !savedId) return

  const site = publicSiteUrl()
  let clientHtml: string | undefined
  try {
    const receiptData = quoteIntakeReceiptFromPayload(payload, savedId)
    receiptData.projectTitle = titleForRow
    clientHtml = renderReceiptEmailHtml(
      receiptData,
      'Thanks for building a quote with Project Backlight. Below is your quote work order — you can print this email or save it as a PDF from your mail app.',
      site,
    )
  } catch (error) {
    console.error('[api] quote receipt html', error)
  }

  let attachments: EmailAttachment[] | undefined
  try {
    const receiptData = quoteIntakeReceiptFromPayload(payload, savedId)
    receiptData.projectTitle = titleForRow
    const pdf = await receiptPdfBase64(receiptData)
    attachments = [
      { filename: receiptPdfFilename(receiptData), content: pdf },
    ]
  } catch (error) {
    console.error('[api] quote receipt pdf', error)
  }

  await sendClientEmail(email, {
    subject: `Your quote work order — ${savedId}`,
    text: [
      summaryForClient,
      '',
      'Your quote work order is attached as a PDF, with the full HTML layout in this message.',
      `Look up this project: ${site}/payment`,
    ].join('\n'),
    html: clientHtml,
    attachments,
  })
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

  let savedId = ''

  try {
    await insertSubmission({
      kind: 'project_inquiry',
      payload,
      clientEmail: email,
      projectTitle: projectTitle || undefined,
      quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : undefined,
    })

    const titleForRow = projectTitle || 'Project quote'
    if (email) {
      const saved = await upsertClientProject({
        id: clientProjectId || undefined,
        email,
        projectTitle: titleForRow,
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
      if (!('id' in saved) || !saved.id) {
        throw new Error('Could not save client project record')
      }
      savedId = saved.id
    } else if (clientProjectId) {
      savedId = clientProjectId
    }
  } catch (error) {
    console.error('[api] submit-project-inquiry save', error)
    return res.status(500).json({ error: 'Could not save inquiry' })
  }

  if (!savedId) {
    return res.status(400).json({ error: 'Email is required to create a project' })
  }

  res.status(200).json({ ok: true, stored: true, projectId: savedId })

  try {
    await sendProjectInquiryNotifications({
      payload,
      email,
      savedId,
      titleForRow: projectTitle || 'Project quote',
      quoteTotal,
    })
  } catch (error) {
    console.error('[api] submit-project-inquiry notifications', error)
  }
}