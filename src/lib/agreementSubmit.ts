import type { CarePlanId } from '@/data/carePlans'
import type { QuoteLineItem } from '@/data/projectPricing'

export type AgreementDeliveryPayload =
  | {
      variant: 'commercial'
      signedAt: string
      name: string
      phone: string
      email: string
      businessName: string
      serviceType: string
      projectTitle: string
      quoteTotal: number
      setupFee?: number
      estimatedTimeline?: string
      quoteLineItems?: QuoteLineItem[]
      carePlanId?: CarePlanId
      webpageIncludes?: string[]
      clientProjectId?: string
      receiptId?: string
      carePlanName?: string
      carePlanMonthly?: number
      signedFullName: string
      signatureDataUrl: string
    }
  | {
      variant: 'community'
      signedAt: string
      name: string
      phone: string
      email: string
      organizationName: string
      projectTitle: string
      receiptId?: string
      signedFullName: string
      signatureDataUrl: string
    }

export async function submitSignedAgreement(
  payload: AgreementDeliveryPayload,
): Promise<{ ok: boolean; stored: boolean }> {
  try {
    const response = await fetch('/api/submit-agreement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (response.status === 503) {
      if (import.meta.env.DEV) {
        console.info('[agreement] backend not configured', payload)
      }
      return { ok: false, stored: false }
    }
    if (!response.ok) {
      throw new Error('Could not save agreement')
    }
    return { ok: true, stored: true }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[agreement] submit failed', error, payload)
    }
    return { ok: false, stored: false }
  }
}