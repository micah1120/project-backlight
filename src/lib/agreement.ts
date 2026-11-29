import type { ServiceType } from '@/data/serviceKinds'

export const AGREEMENT_STORAGE_KEY = 'projectbacklight-client-agreement'

export type ClientAgreementRecord = {
  name: string
  phone: string
  email: string
  businessName: string
  serviceType: ServiceType
  projectTitle: string
  quoteTotal: number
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