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