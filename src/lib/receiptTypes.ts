import type { CarePlanId } from '../data/carePlans'
import type { QuoteLineItem } from '../data/projectPricing'

export type PaymentReceiptData = {
  kind: 'payment'
  receiptId: string
  issuedAt: string
  name: string
  phone: string
  email: string
  projectTitle: string
  amount: number
  stripeSessionId?: string
  paymentStatus?: string
}

export type AgreementReceiptData = {
  kind: 'agreement'
  receiptId: string
  issuedAt: string
  name: string
  phone: string
  email: string
  businessName: string
  serviceType: string
  projectTitle: string
  projectId?: string
  quoteTotal: number
  setupFee: number
  estimatedTimeline?: string
  quoteLineItems?: QuoteLineItem[]
  depositDue: number
  milestoneMid: number
  milestoneFinal: number
  carePlanName?: string
  carePlanMonthly?: number
  carePlanId?: CarePlanId
  webpageIncludes?: string[]
  signedFullName: string
  signatureDataUrl?: string
}

export type QuoteIntakeReceiptData = {
  kind: 'quote-intake'
  receiptId: string
  issuedAt: string
  projectId: string
  name: string
  phone: string
  email: string
  businessName: string
  serviceType: string
  projectTitle: string
  quoteTotal: number
  setupFee: number
  estimatedTimeline?: string
  quoteLineItems?: QuoteLineItem[]
  depositDue: number
  callWhen?: string
  comments?: string
  webpageIncludes?: string[]
}

export type CommunityAgreementReceiptData = {
  kind: 'community-agreement'
  receiptId: string
  issuedAt: string
  name: string
  phone: string
  email: string
  organizationName: string
  projectTitle: string
  signedFullName: string
  signatureDataUrl?: string
}

export type ReceiptData =
  | PaymentReceiptData
  | AgreementReceiptData
  | CommunityAgreementReceiptData
  | QuoteIntakeReceiptData

export function createReceiptId(kind: ReceiptData['kind']) {
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase()
  const prefix =
    kind === 'payment'
      ? 'PAY'
      : kind === 'community-agreement'
        ? 'NPO'
        : 'AGR'
  return `${prefix}-${stamp}-${suffix}`
}

export function formatReceiptDate(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(iso))
}

export function receiptDocumentTitle(data: ReceiptData) {
  if (data.kind === 'payment') return 'Payment receipt'
  if (data.kind === 'community-agreement') return 'Community work order'
  if (data.kind === 'quote-intake') return 'Quote work order'
  return 'Signed work order & agreement'
}

export type ReceiptAction = {
  label: string
  onClick: () => void
}

export function receiptDocumentKindLabel(data: ReceiptData) {
  if (data.kind === 'payment') return 'Payment'
  if (data.kind === 'community-agreement') return 'Community agreement'
  if (data.kind === 'quote-intake') return 'Quote intake'
  return 'Commercial agreement'
}