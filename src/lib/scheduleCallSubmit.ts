import type { ServiceType } from '@/data/serviceKinds'
import { formatUsd } from '@/data/projectPricing'
import type { QuoteLineItem } from '@/data/projectPricing'
import type { WebsiteQuizSnapshot } from '@/lib/websiteQuiz'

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
  quiz?: WebsiteQuizSnapshot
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
): Promise<{ ok: true; stored: boolean }> {
  try {
    const response = await fetch('/api/submit-schedule-call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (response.status === 503) {
      if (import.meta.env.DEV) {
        console.info('[schedule-call] backend not configured', payload)
      }
      return { ok: true, stored: false }
    }
    if (!response.ok) throw new Error('Could not save call request')
    return { ok: true, stored: true }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[schedule-call] submit failed', error, payload)
    }
    return { ok: true, stored: false }
  }
}