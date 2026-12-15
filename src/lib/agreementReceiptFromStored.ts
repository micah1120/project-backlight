import { BALANCE_PERCENT, DEPOSIT_PERCENT } from '@/data/projectPricing'
import type { QuoteLineItem } from '@/data/projectPricing'
import type { CarePlanId } from '@/data/carePlans'
import type { AgreementReceiptData } from '@/lib/receiptTypes'
import type { StudioSignedAgreement } from '@/lib/studioTypes'

export type StoredProjectForReceipt = {
  id: string
  email: string
  name: string
  phone: string
  businessName?: string
  serviceType?: string
  projectTitle: string
  quoteTotal: number
  setupFee?: number
  estimatedTimeline?: string
  quoteLineItems?: QuoteLineItem[]
  depositDue?: number
  signedAgreement?: StudioSignedAgreement
}

export function agreementReceiptFromStoredProject(
  project: StoredProjectForReceipt,
): AgreementReceiptData | null {
  const signed = project.signedAgreement
  if (!signed?.signedAt || !signed.signedFullName || !signed.receiptId) {
    return null
  }

  const quoteTotal = project.quoteTotal
  const depositDue =
    project.depositDue ??
    (Number.isFinite(quoteTotal)
      ? Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100
      : 0)
  const milestoneFinal = Number.isFinite(quoteTotal)
    ? Math.round(quoteTotal * BALANCE_PERCENT * 100) / 100
    : 0

  return {
    kind: 'agreement',
    receiptId: signed.receiptId,
    issuedAt: signed.signedAt,
    name: project.name,
    phone: project.phone,
    email: project.email,
    businessName: project.businessName ?? '',
    serviceType: project.serviceType ?? 'Project',
    projectTitle: project.projectTitle,
    projectId: project.id,
    quoteTotal,
    setupFee: signed.setupFee ?? project.setupFee ?? 0,
    estimatedTimeline:
      signed.estimatedTimeline || project.estimatedTimeline || undefined,
    quoteLineItems: signed.quoteLineItems?.length
      ? signed.quoteLineItems
      : project.quoteLineItems,
    depositDue,
    milestoneMid: 0,
    milestoneFinal,
    carePlanName: signed.carePlanName || undefined,
    carePlanMonthly: signed.carePlanMonthly ?? 0,
    carePlanId: signed.carePlanId as CarePlanId | undefined,
    signedFullName: signed.signedFullName,
    signatureDataUrl: signed.signatureDataUrl,
  }
}