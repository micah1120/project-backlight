import { DEPOSIT_PERCENT } from '../src/data/projectPricing.js'
import { rowHasSignedAgreement, type ClientProjectRow } from './studioDb.js'

export type StudioClientMilestone =
  | 'quote'
  | 'awaiting_signature'
  | 'awaiting_retainer'
  | 'in_build'
  | 'awaiting_balance'
  | 'paid_in_full'

export function milestoneLabel(milestone: StudioClientMilestone): string {
  switch (milestone) {
    case 'quote':
      return 'Quote / intake'
    case 'awaiting_signature':
      return 'Awaiting agreement'
    case 'awaiting_retainer':
      return 'Awaiting retainer'
    case 'in_build':
      return 'Build in progress'
    case 'awaiting_balance':
      return 'Awaiting final balance'
    case 'paid_in_full':
      return 'Paid in full'
  }
}

export function clientMilestoneFromRow(
  row: ClientProjectRow,
  agreementSubmissionKeys?: Set<string>,
): StudioClientMilestone {
  const quoteTotal = Number(row.quote_total) || 0
  const paid = Number(row.amount_paid) || 0
  const depositDue =
    row.deposit_due != null
      ? Number(row.deposit_due)
      : Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100
  const signed = rowHasSignedAgreement(row, agreementSubmissionKeys)

  if (quoteTotal > 0 && paid >= quoteTotal - 0.01) return 'paid_in_full'
  if (!signed) {
    return quoteTotal > 0 ? 'awaiting_signature' : 'quote'
  }
  if (paid < depositDue - 0.01) return 'awaiting_retainer'
  if (paid < quoteTotal - 0.01) return 'in_build'
  return 'awaiting_balance'
}

export function amountOwed(quoteTotal: number, amountPaid: number) {
  return Math.max(0, Math.round((quoteTotal - amountPaid) * 100) / 100)
}