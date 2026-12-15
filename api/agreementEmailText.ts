import {
  BALANCE_PERCENT,
  DEPOSIT_PERCENT,
} from '../src/data/projectPricing.js'
import type { QuoteLineItem } from '../src/data/projectPricing.js'
import {
  commercialAgreementPlainText,
  communityAgreementPlainText,
  carePlanIdFromName,
} from '../src/lib/agreementDocument.js'
import type { CarePlanId } from '../src/data/carePlans.js'
import { DEFAULT_CARE_PLAN_ID } from '../src/data/carePlans.js'

const RETAINER_PERCENT = 0.5

function quoteLines(payload: Record<string, unknown>): QuoteLineItem[] {
  if (!Array.isArray(payload.quoteLineItems)) return []
  return payload.quoteLineItems.filter(
    (line): line is QuoteLineItem =>
      !!line &&
      typeof line === 'object' &&
      'id' in line &&
      'label' in line &&
      'price' in line,
  ) as QuoteLineItem[]
}

export function commercialAgreementEmailBody(
  payload: Record<string, unknown>,
  clientProjectId: string,
  receiptId: string,
) {
  const quoteTotal = Number(payload.quoteTotal)
  const deposit = Number.isFinite(quoteTotal)
    ? Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100
    : 0
  const balanceDue = Number.isFinite(quoteTotal)
    ? Math.round(quoteTotal * BALANCE_PERCENT * 100) / 100
    : 0
  const carePlanId = (
    typeof payload.carePlanId === 'string'
      ? payload.carePlanId
      : carePlanIdFromName(
          typeof payload.carePlanName === 'string'
            ? payload.carePlanName
            : undefined,
        )
  ) as CarePlanId

  const document = commercialAgreementPlainText(
    {
      serviceType:
        typeof payload.serviceType === 'string' ? payload.serviceType : '',
      quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : 0,
      setupFee: Number(payload.setupFee) || 0,
      quoteLineItems: quoteLines(payload),
      estimatedTimeline:
        typeof payload.estimatedTimeline === 'string'
          ? payload.estimatedTimeline
          : '',
      carePlanId: carePlanId ?? DEFAULT_CARE_PLAN_ID,
      deposit,
      balanceDue,
    },
    {
      name: typeof payload.name === 'string' ? payload.name : undefined,
      email: typeof payload.email === 'string' ? payload.email : undefined,
      phone: typeof payload.phone === 'string' ? payload.phone : undefined,
      businessName:
        typeof payload.businessName === 'string'
          ? payload.businessName
          : undefined,
      projectTitle:
        typeof payload.projectTitle === 'string'
          ? payload.projectTitle
          : undefined,
      projectId: clientProjectId,
      receiptId,
      signedFullName:
        typeof payload.signedFullName === 'string'
          ? payload.signedFullName
          : '',
      signedAt:
        typeof payload.signedAt === 'string' ? payload.signedAt : '',
    },
  )

  const retainer = Number.isFinite(quoteTotal)
    ? Math.round(quoteTotal * RETAINER_PERCENT * 100) / 100
    : 0

  return [
    document,
    '',
    '---',
    `Project retainer due before work starts: $${retainer.toLocaleString()}`,
    'Pay the retainer at your project payment page when you are ready.',
  ].join('\n')
}

export function communityAgreementEmailBody(
  payload: Record<string, unknown>,
  receiptId: string,
) {
  return communityAgreementPlainText({
    name: typeof payload.name === 'string' ? payload.name : undefined,
    email: typeof payload.email === 'string' ? payload.email : undefined,
    phone: typeof payload.phone === 'string' ? payload.phone : undefined,
    organizationName:
      typeof payload.organizationName === 'string'
        ? payload.organizationName
        : undefined,
    projectTitle:
      typeof payload.projectTitle === 'string'
        ? payload.projectTitle
        : undefined,
    receiptId,
    signedFullName:
      typeof payload.signedFullName === 'string' ? payload.signedFullName : '',
    signedAt: typeof payload.signedAt === 'string' ? payload.signedAt : '',
  })
}

export function retainerPaymentPageUrl(site: string, projectId: string) {
  const base = site.replace(/\/$/, '')
  const params = new URLSearchParams({
    project: projectId.trim().toUpperCase(),
    kind: 'retainer',
  })
  return `${base}/payment?${params.toString()}`
}

export function retainerPayCtaHtml(
  site: string,
  projectId: string,
  amountUsd: number,
) {
  const url = retainerPaymentPageUrl(site, projectId)
  const amount = amountUsd.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
    minimumFractionDigits: amountUsd % 1 === 0 ? 0 : 2,
  })
  return `<div style="max-width:640px;margin:0 auto 20px;font-family:system-ui,-apple-system,sans-serif;">
  <div style="background:#fff;border:1px solid #e5e5e5;border-radius:16px;padding:20px 22px;">
    <p style="margin:0 0 14px;font-size:15px;line-height:1.55;color:#222;">Your agreement is signed. When you are ready for work to begin, pay the project retainer <strong>${amount}</strong> securely online.</p>
    <a href="${url}" style="display:inline-block;background:#111;color:#fafafa;text-decoration:none;padding:13px 24px;border-radius:999px;font-size:14px;font-weight:600;">Pay retainer</a>
    <p style="margin:14px 0 0;font-size:12px;line-height:1.5;color:#666;">This link opens checkout with your project details filled in. Project ID: <strong>${projectId}</strong></p>
  </div>
</div>`
}

export function retainerPayCtaPlainText(
  site: string,
  projectId: string,
  amountUsd: number,
) {
  const url = retainerPaymentPageUrl(site, projectId)
  const amount = amountUsd.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
    minimumFractionDigits: amountUsd % 1 === 0 ? 0 : 2,
  })
  return [
    '',
    `Pay your project retainer (${amount}) when you are ready:`,
    url,
    '',
    `Project ID: ${projectId}`,
  ].join('\n')
}