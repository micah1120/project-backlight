import type { VercelRequest, VercelResponse } from '@vercel/node'

import { backendUnavailable, requirePost } from './http'
import { notifyStudio, publicSiteUrl, sendClientEmail } from './notifyStudio'
import { insertSubmission, upsertClientProject } from './studioDb'
import { isStudioBackendConfigured } from './supabaseAdmin'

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

    await notifyStudio({
      subject: `Signed agreement — ${projectTitle || email}`,
      text: [
        `Variant: ${payload.variant ?? 'commercial'}`,
        `Signed by: ${payload.signedFullName ?? '—'}`,
        `Client: ${payload.name ?? '—'} <${email}>`,
        `Project: ${projectTitle}`,
        variant === 'agreement_commercial'
          ? `Project ID: ${clientProjectId || '—'}`
          : '',
        variant === 'agreement_commercial'
          ? `Quote: $${quoteTotal}`
          : `Org: ${payload.organizationName ?? '—'}`,
        variant === 'agreement_commercial' && Number.isFinite(quoteTotal)
          ? `Project retainer: $${Math.round(quoteTotal * RETAINER_PERCENT * 100) / 100}`
          : '',
      ].join('\n'),
    })

    if (variant === 'agreement_commercial' && email && clientProjectId) {
      const site = publicSiteUrl()
      const retainer = Number.isFinite(quoteTotal)
        ? Math.round(quoteTotal * RETAINER_PERCENT * 100) / 100
        : 0
      await sendClientEmail(email, {
        subject: `Agreement signed — ${clientProjectId}`,
        text: [
          `Your agreement for ${projectTitle || 'your project'} is signed.`,
          '',
          `Project ID: ${clientProjectId}`,
          `Project retainer due before work starts: $${retainer.toLocaleString()}`,
          '',
          'The retainer is 50% of the project total. It holds your start date and compensates the studio for other work set aside. Once the project has started, none of it is refunded. Up to 25% may be refunded depending on the milestone.',
          '',
          `Pay the retainer: ${site}/payment`,
        ].join('\n'),
      })
    }

    return res.status(200).json({ ok: true, stored: true })
  } catch (error) {
    console.error('[api] submit-agreement', error)
    return res.status(500).json({ error: 'Could not save agreement' })
  }
}