import { getCarePlan, type CarePlanId } from '@/data/carePlans'
import { BALANCE_PERCENT, DEPOSIT_PERCENT } from '@/data/projectPricing'
import type { QuoteLineItem } from '@/data/projectPricing'
import type { InstagramLeadService } from '@/data/instagramLeadOffer'
import type { ServiceType } from '@/data/serviceKinds'
import type {
  AgreementReceiptData,
  CommunityAgreementReceiptData,
} from '@/lib/receiptTypes'

export function agreementReceiptFromDraft(input: {
  name: string
  phone: string
  email: string
  businessName: string
  serviceType: ServiceType | InstagramLeadService | ''
  projectTitle: string
  projectId: string
  quoteTotal: number
  setupFee: number
  quoteLineItems: QuoteLineItem[]
  estimatedTimeline: string
  carePlanId: CarePlanId
  webpageIncludes?: string[]
  signedFullName?: string
  signatureDataUrl?: string
  receiptId?: string
}): AgreementReceiptData {
  const carePlan = getCarePlan(input.carePlanId)
  const depositDue =
    Math.round(input.quoteTotal * DEPOSIT_PERCENT * 100) / 100
  const milestoneFinal =
    Math.round(input.quoteTotal * BALANCE_PERCENT * 100) / 100
  const id =
    input.receiptId?.trim() ||
    input.projectId?.trim() ||
    `DRAFT-${Date.now().toString(36).toUpperCase()}`

  return {
    kind: 'agreement',
    receiptId: id,
    issuedAt: new Date().toISOString(),
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    businessName: input.businessName.trim(),
    serviceType: input.serviceType || 'Project',
    projectTitle: input.projectTitle.trim() || 'Project',
    projectId: input.projectId.trim() || undefined,
    quoteTotal: input.quoteTotal,
    setupFee: input.setupFee,
    estimatedTimeline: input.estimatedTimeline,
    quoteLineItems: input.quoteLineItems,
    depositDue,
    milestoneMid: 0,
    milestoneFinal,
    carePlanName: carePlan.name,
    carePlanMonthly: carePlan.monthlyPrice,
    carePlanId: input.carePlanId,
    webpageIncludes: input.webpageIncludes?.filter(Boolean),
    signedFullName: input.signedFullName?.trim() ?? '',
    signatureDataUrl: input.signatureDataUrl,
  }
}

export function communityAgreementReceiptFromDraft(input: {
  name: string
  phone: string
  email: string
  organizationName: string
  projectTitle: string
  signedFullName?: string
  signatureDataUrl?: string
  receiptId?: string
}): CommunityAgreementReceiptData {
  const id =
    input.receiptId?.trim() ||
    `NPO-${Date.now().toString(36).toUpperCase()}`
  return {
    kind: 'community-agreement',
    receiptId: id,
    issuedAt: new Date().toISOString(),
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    organizationName: input.organizationName.trim(),
    projectTitle:
      input.projectTitle.trim() ||
      `${input.organizationName.trim()} website`,
    signedFullName: input.signedFullName?.trim() ?? '',
    signatureDataUrl: input.signatureDataUrl,
  }
}