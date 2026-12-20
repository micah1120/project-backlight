import type { CarePlanId } from '@/data/carePlans'
import type { InstagramLeadService } from '@/data/instagramLeadOffer'
import type { ServiceType } from '@/data/serviceKinds'
import type { QuoteLineItem } from '@/data/projectPricing'

export const AGREEMENT_STORAGE_KEY = 'projectbacklight-client-agreement'

export type ClientAgreementRecord = {
  name: string
  phone: string
  email: string
  businessName: string
  serviceType: ServiceType | InstagramLeadService
  projectTitle: string
  quoteTotal: number
  setupFee: number
  quoteLineItems: QuoteLineItem[]
  estimatedTimeline: string
  carePlanId: CarePlanId
  signatureDataUrl: string
  signedFullName: string
  signedAt: string
}

export function saveClientAgreement(record: ClientAgreementRecord) {
  sessionStorage.setItem(AGREEMENT_STORAGE_KEY, JSON.stringify(record))
}

export function loadClientAgreement(): ClientAgreementRecord | null {
  const raw = sessionStorage.getItem(AGREEMENT_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as ClientAgreementRecord
  } catch {
    return null
  }
}