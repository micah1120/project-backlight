import type { QuoteLineItem } from '@/data/projectPricing'
import type { PipelineStage } from '@/lib/studioPipeline'

export type StudioSignedAgreement = {
  signedAt: string
  signedFullName: string
  receiptId: string
  signatureDataUrl?: string
  setupFee: number
  estimatedTimeline: string
  quoteLineItems: QuoteLineItem[]
  carePlanName: string
  carePlanMonthly: number
  carePlanId?: string
}

export type StudioSubmissionSummary = {
  id: string
  kind: string
  createdAt: string
  quoteTotal?: number
  payload: Record<string, unknown>
}

export type StudioPaymentSummary = {
  id: string
  createdAt: string
  amountCents: number | null
  currency: string
  receiptId: string | null
  stripeSessionId: string
}

export type StudioClientDetail = {
  id: string
  email: string
  projectTitle: string
  quoteTotal: number
  amountPaid: number
  amountOwed: number
  name: string
  phone: string
  businessName?: string
  serviceType?: string
  setupFee?: number
  depositDue?: number
  estimatedTimeline?: string
  quoteLineItems: QuoteLineItem[]
  signedAgreement?: StudioSignedAgreement
  milestone: string
  milestoneLabel: string
  pipelineStage?: PipelineStage | null
  clientDashboardNa?: boolean
  liveSiteUrl?: string
  updatedAt?: string
  submissions: StudioSubmissionSummary[]
  payments: StudioPaymentSummary[]
}

export type BookMilestoneStage = 'pending' | 'in_progress' | 'completed'

export type ClientBookEntry = {
  key: string
  bookId: string | null
  name: string
  email: string
  phone: string
  projectTitle?: string
  businessName?: string
  notes?: string
  status: 'lead' | 'active' | 'past' | 'partner'
  milestoneStage: BookMilestoneStage
  primaryProjectId?: string | null
  projectIds: string[]
  projectCount: number
  totalQuoted: number
  totalPaid: number
  fromProjectsOnly: boolean
}