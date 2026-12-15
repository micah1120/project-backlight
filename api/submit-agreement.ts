import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http.js'
import {
  commercialAgreementEmailBody,
  communityAgreementEmailBody,
  retainerPayCtaHtml,
  retainerPayCtaPlainText,
} from './agreementEmailText.js'
import { agreementReceiptFromPayload } from './agreementReceiptData.js'
import { notifyStudio, publicSiteUrl, sendClientEmail } from './notifyStudio.js'
import {
  getClientProjectById,
  insertSubmission,
  upsertClientProject,
} from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'
import { renderReceiptEmailHtml } from '../src/lib/receiptDocumentHtml.js'
import { receiptPdfBase64, receiptPdfFilename } from './receiptPdf.js'
import type { EmailAttachment } from './notifyStudio.js'

/** Matches DEPOSIT_PERCENT in src/data/projectPricing.ts */
const RETAINER_PERCENT = 0.5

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

    let clientProjectId =
      typeof payload.clientProjectId === 'string' ? payload.clientProjectId : ''

    if (variant === 'agreement_commercial' && email && projectTitle) {
      const retainerDue = Number.isFinite(quoteTotal)
        ? Math.round(quoteTotal * RETAINER_PERCENT * 100) / 100
        : undefined
      const signedAt =
        typeof payload.signedAt === 'string' ? payload.signedAt : ''
      const signedFullName =
        typeof payload.signedFullName === 'string' ? payload.signedFullName : ''
      const signedAgreement =
        signedAt && signedFullName
          ? {
              signedAt,
              signedFullName,
              receiptId:
                typeof payload.receiptId === 'string' && payload.receiptId
                  ? payload.receiptId
                  : `AGR-${clientProjectId || 'SIGNED'}`,
              signatureDataUrl:
                typeof payload.signatureDataUrl === 'string'
                  ? payload.signatureDataUrl
                  : undefined,
              setupFee: Number(payload.setupFee) || 0,
              estimatedTimeline:
                typeof payload.estimatedTimeline === 'string'
                  ? payload.estimatedTimeline
                  : '',
              quoteLineItems: Array.isArray(payload.quoteLineItems)
                ? payload.quoteLineItems
                : [],
              carePlanName:
                typeof payload.carePlanName === 'string'
                  ? payload.carePlanName
                  : '',
              carePlanMonthly: Number(payload.carePlanMonthly) || 0,
              carePlanId:
                typeof payload.carePlanId === 'string'
                  ? payload.carePlanId
                  : undefined,
            }
          : undefined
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
          typeof payload.serviceType === 'string'
            ? payload.serviceType
            : undefined,
        setupFee: Number(payload.setupFee) || undefined,
        depositDue: retainerDue,
        signedAgreement,
        estimatedTimeline:
          typeof payload.estimatedTimeline === 'string'
            ? payload.estimatedTimeline
            : undefined,
        quoteLineItems: Array.isArray(payload.quoteLineItems)
          ? payload.quoteLineItems
          : [],
      })
      if ('id' in saved && saved.id) clientProjectId = saved.id
    }

    const receiptId =
      typeof payload.receiptId === 'string' && payload.receiptId
        ? payload.receiptId
        : `AGR-${clientProjectId || 'SIGNED'}`

    const agreementCopy =
      variant === 'agreement_commercial'
        ? commercialAgreementEmailBody(payload, clientProjectId, receiptId)
        : communityAgreementEmailBody(payload, receiptId)

    const receiptData = agreementReceiptFromPayload(
      payload,
      clientProjectId,
      receiptId,
      variant,
    )
    const site = publicSiteUrl()

    let retainerDueNow = 0
    if (
      variant === 'agreement_commercial' &&
      clientProjectId &&
      Number.isFinite(quoteTotal)
    ) {
      const row = await getClientProjectById(clientProjectId)
      const paid = row?.amount_paid != null ? Number(row.amount_paid) : 0
      const deposit =
        row?.deposit_due != null
          ? Number(row.deposit_due)
          : Math.round(quoteTotal * RETAINER_PERCENT * 100) / 100
      if (deposit > 0 && paid < deposit - 0.01) {
        retainerDueNow = Math.round((deposit - paid) * 100) / 100
      }
    }

    const clientRetainerCta =
      retainerDueNow > 0 && clientProjectId
        ? retainerPayCtaHtml(site, clientProjectId, retainerDueNow)
        : ''

    let studioHtml: string | undefined
    let clientHtml: string | undefined
    try {
      studioHtml = renderReceiptEmailHtml(
        receiptData,
        'A client signed this agreement. Full work order attached.',
        site,
      )
      clientHtml = renderReceiptEmailHtml(
        receiptData,
        'Thank you — this is your signed work order and agreement for your records.',
        site,
        clientRetainerCta,
      )
    } catch (error) {
      console.error('[api] agreement receipt html', error)
    }

    let attachments: EmailAttachment[] | undefined
    try {
      const pdf = await receiptPdfBase64(receiptData)
      attachments = [{ filename: receiptPdfFilename(receiptData), content: pdf }]
    } catch (error) {
      console.error('[api] agreement receipt pdf', error)
    }

    await notifyStudio({
      subject: `Signed agreement — ${projectTitle || email}`,
      text: agreementCopy,
      html: studioHtml,
      attachments,
    })

    if (email) {
      const paymentNote =
        retainerDueNow > 0 && clientProjectId
          ? retainerPayCtaPlainText(site, clientProjectId, retainerDueNow)
          : ''
      await sendClientEmail(email, {
        subject: `Your signed agreement — ${projectTitle || receiptId}`,
        text: [
          `Thank you — this is your full copy of the agreement as signed.`,
          'A PDF work order is attached; the HTML body matches the branded layout on the site.',
          '',
          agreementCopy,
          paymentNote,
        ].join('\n'),
        html: clientHtml,
        attachments,
      })
    }

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-agreement', error)
    return res.status(500).json({ error: 'Could not save agreement' })
  }
}