import type { ServiceType } from '@/data/serviceKinds'
import { formatUsd } from '@/data/projectPricing'
import type { QuoteLineItem } from '@/data/projectPricing'

export type ScheduleCallQuoteSnapshot = {
  service: ServiceType
  quoteTotal: number
  depositDue: number
  setupFee: number
  estimatedTimeline: string
  lineItems: QuoteLineItem[]
}

export type ScheduleCallPayload = {
  name: string
  email: string
  service: ServiceType
  date: string
  time: string
  question: string
  quote?: ScheduleCallQuoteSnapshot
}

export function buildScheduleQuestionFromQuote(
  quote: ScheduleCallQuoteSnapshot,
): string {
  return [
    `I'd like to walk through my ${quote.service} project estimate (${formatUsd(quote.quoteTotal)} total, ${formatUsd(quote.depositDue)} project retainer).`,
    `Package includes the standard features for ${quote.service} (no separate add-ons).`,
    `Estimated build: ${quote.estimatedTimeline}.`,
    'Happy to confirm scope and next steps on the call.',
  ].join(' ')
}

export async function submitScheduleCallRequest(
  payload: ScheduleCallPayload,
): Promise<{ ok: true; pendingDelivery: true }> {
  if (import.meta.env.DEV) {
    console.info('[schedule-call] delivery pending integration', payload)
  }
  await new Promise((resolve) => setTimeout(resolve, 200))
  return { ok: true, pendingDelivery: true }
}