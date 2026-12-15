import type { CarePlanId } from '@/data/carePlans'
import { BALANCE_PERCENT, DEPOSIT_PERCENT } from '@/data/projectPricing'
import type { QuoteLineItem } from '@/data/projectPricing'
import type { ClientProject } from '@/lib/clientProjectsDb'
import type { AgreementReceiptData } from '@/lib/receipts'

/** Copy of a commercial agreement already signed for one project. */
export type SignedAgreement = {
  signedAt: string
  signedFullName: string
  receiptId: string
  signatureDataUrl?: string
  setupFee: number
  estimatedTimeline: string
  quoteLineItems: QuoteLineItem[]
  carePlanName: string
  carePlanMonthly: number
  carePlanId?: CarePlanId
}

export function agreementReceiptFromProject(
  project: ClientProject,
): AgreementReceiptData | null {
  const signed = project.signedAgreement
  if (!signed) return null

  const quoteTotal = project.quoteTotal
  const depositDue = Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100
  const balanceDue = Math.round(quoteTotal * BALANCE_PERCENT * 100) / 100

  return {
    kind: 'agreement',
    receiptId: signed.receiptId,
    issuedAt: signed.signedAt,
    name: project.name,
    phone: project.phone,
    email: project.email,
    businessName: project.businessName ?? '',
    serviceType: project.serviceType ?? '',
    projectTitle: project.projectTitle,
    projectId: project.id,
    quoteTotal,
    setupFee: signed.setupFee,
    estimatedTimeline: signed.estimatedTimeline,
    quoteLineItems: signed.quoteLineItems,
    depositDue,
    milestoneMid: 0,
    milestoneFinal: balanceDue,
    carePlanName: signed.carePlanName,
    carePlanMonthly: signed.carePlanMonthly,
    carePlanId: signed.carePlanId,
    signedFullName: signed.signedFullName,
    signatureDataUrl: signed.signatureDataUrl,
  }
}
