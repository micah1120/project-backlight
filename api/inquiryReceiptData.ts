import type { QuoteLineItem } from '../src/data/projectPricing.js'
import type { QuoteIntakeReceiptData } from '../src/lib/receiptTypes.js'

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

export function quoteIntakeReceiptFromPayload(
  payload: Record<string, unknown>,
  projectId: string,
): QuoteIntakeReceiptData {
  const submittedAt =
    typeof payload.submittedAt === 'string'
      ? payload.submittedAt
      : new Date().toISOString()
  const quoteTotal = Number(payload.quoteTotal)
  const depositDue = Number(payload.depositDue)

  return {
    kind: 'quote-intake',
    receiptId: projectId,
    issuedAt: submittedAt,
    projectId,
    name: typeof payload.name === 'string' ? payload.name : '',
    phone: typeof payload.phone === 'string' ? payload.phone : '',
    email: typeof payload.email === 'string' ? payload.email : '',
    businessName:
      typeof payload.businessName === 'string' ? payload.businessName : '',
    serviceType:
      typeof payload.service === 'string' ? payload.service : '',
    projectTitle:
      typeof payload.businessName === 'string' && payload.businessName.trim()
        ? payload.businessName.trim()
        : typeof payload.name === 'string'
          ? `${payload.name} — ${typeof payload.service === 'string' ? payload.service : 'project'}`
          : typeof payload.service === 'string'
            ? payload.service
            : 'Project quote',
    quoteTotal: Number.isFinite(quoteTotal) ? quoteTotal : 0,
    setupFee: Number(payload.setupFee) || 0,
    estimatedTimeline:
      typeof payload.estimatedTimeline === 'string'
        ? payload.estimatedTimeline
        : undefined,
    quoteLineItems: quoteLines(payload),
    depositDue: Number.isFinite(depositDue) ? depositDue : 0,
    callWhen: [payload.callDate, payload.callTime].filter(Boolean).join(' '),
    comments: typeof payload.comments === 'string' ? payload.comments : '',
    webpageIncludes: Array.isArray(payload.webpageIncludes)
      ? payload.webpageIncludes.filter(
          (item): item is string => typeof item === 'string' && item.trim() !== '',
        )
      : undefined,
  }
}