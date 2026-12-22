import {
  BALANCE_PERCENT,
  DEPOSIT_PERCENT,
} from '../data/projectPricing.js'
import type { QuoteLineItem } from '../data/projectPricing.js'
import { carePlanIdFromName } from './agreementDocument.js'
import type { CarePlanId } from '../data/carePlans.js'
import { DEFAULT_CARE_PLAN_ID } from '../data/carePlans.js'
import type {
  AgreementReceiptData,
  CommunityAgreementReceiptData,
} from './receiptTypes.js'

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

export function agreementReceiptFromPayload(
  payload: Record<string, unknown>,
  clientProjectId: string,
  receiptId: string,
  variant: 'agreement_commercial' | 'agreement_community',
): AgreementReceiptData | CommunityAgreementReceiptData {
  const signedAt =
    typeof payload.signedAt === 'string' ? payload.signedAt : new Date().toISOString()

  if (variant === 'agreement_community') {
    return {
      kind: 'community-agreement',
      receiptId,
      issuedAt: signedAt,
      name: typeof payload.name === 'string' ? payload.name : '',
      phone: typeof payload.phone === 'string' ? payload.phone : '',
      email: typeof payload.email === 'string' ? payload.email : '',
      organizationName:
        typeof payload.organizationName === 'string'
          ? payload.organizationName
          : '',
      projectTitle:
        typeof payload.projectTitle === 'string' ? payload.projectTitle : '',
      signedFullName:
        typeof payload.signedFullName === 'string' ? payload.signedFullName : '',
      signatureDataUrl:
        typeof payload.signatureDataUrl === 'string'
          ? payload.signatureDataUrl
          : undefined,
    }
  }

  const quoteTotal = Number(payload.quoteTotal)
  const depositDue = Number.isFinite(quoteTotal)
    ? Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100
    : 0
  const milestoneFinal = Number.isFinite(quoteTotal)
    ? Math.round(quoteTotal * BALANCE_PERCENT * 100) / 100
    : 0

  return {
    kind: 'agreement',
    receiptId,
    issuedAt: signedAt,
    name: typeof payload.name === 'string' ? payload.name : '',
    phone: typeof payload.phone === 'string' ? payload.phone : '',
    email: typeof payload.email === 'string' ? payload.email : '',
    businessName:
      typeof payload.businessName === 'string' ? payload.businessName : '',
    serviceType:
      typeof payload.serviceType === 'string' ? payload.serviceType : '',
    projectTitle:
      typeof payload.projectTitle === 'string' ? payload.projectTitle : '',
    projectId: clientProjectId || undefined,
    quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : 0,
    setupFee: Number(payload.setupFee) || 0,
    estimatedTimeline:
      typeof payload.estimatedTimeline === 'string'
        ? payload.estimatedTimeline
        : undefined,
    quoteLineItems: quoteLines(payload),
    depositDue,
    milestoneMid: 0,
    milestoneFinal,
    carePlanName:
      typeof payload.carePlanName === 'string' ? payload.carePlanName : undefined,
    carePlanMonthly: Number(payload.carePlanMonthly) || 0,
    carePlanId: (typeof payload.carePlanId === 'string'
      ? payload.carePlanId
      : carePlanIdFromName(
          typeof payload.carePlanName === 'string'
            ? payload.carePlanName
            : undefined,
        ) ?? DEFAULT_CARE_PLAN_ID) as CarePlanId,
    webpageIncludes: Array.isArray(payload.webpageIncludes)
      ? payload.webpageIncludes.filter(
          (item): item is string => typeof item === 'string' && item.trim() !== '',
        )
      : undefined,
    signedFullName:
      typeof payload.signedFullName === 'string' ? payload.signedFullName : '',
    signatureDataUrl:
      typeof payload.signatureDataUrl === 'string'
        ? payload.signatureDataUrl
        : undefined,
  }
}