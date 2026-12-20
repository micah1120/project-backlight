import { DEPOSIT_PERCENT } from '@/data/projectPricing'
import type { QuoteLineItem } from '@/data/projectPricing'

export const INSTAGRAM_LEAD_SERVICE = 'Turn your Instagram into a website' as const

export type InstagramLeadService = typeof INSTAGRAM_LEAD_SERVICE

export const INSTAGRAM_LEAD_LINE_ID = 'instagram-lead-page'

/** Full price before the limited-time holiday markdown. */
export const INSTAGRAM_LEAD_LIST_PRICE = 1499

/** Half off, rounded to the dollar. */
export const INSTAGRAM_LEAD_PRICE = 750

export const INSTAGRAM_LEAD_TIMELINE = '1 week'

export const instagramLeadLineItem: QuoteLineItem = {
  id: INSTAGRAM_LEAD_LINE_ID,
  label: 'Turn your Instagram into a website — 50% off, ends 1/11',
  price: INSTAGRAM_LEAD_PRICE,
}

export function instagramLeadDeposit(total = INSTAGRAM_LEAD_PRICE) {
  return Math.round(total * DEPOSIT_PERCENT * 100) / 100
}

export function isInstagramLeadOffer(
  lineItems: { id: string }[] | undefined,
) {
  return Boolean(lineItems?.some((line) => line.id === INSTAGRAM_LEAD_LINE_ID))
}

export function formatOfferUsd(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}
