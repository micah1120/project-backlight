export type CommunityInquiryPayload = {
  name: string
  email: string
  phone: string
  organizationName: string
  organizationUrl: string
  cause: string
  siteNeeds: string
  date: string
  time: string
}

export async function submitCommunityInquiry(
  payload: CommunityInquiryPayload,
): Promise<{ ok: true; stored: boolean }> {
  try {
    const response = await fetch('/api/submit-community-inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (response.status === 503) {
      if (import.meta.env.DEV) {
        console.info('[community-inquiry] backend not configured', payload)
      }
      return { ok: true, stored: false }
    }
    if (!response.ok) {
      throw new Error('Could not save community inquiry')
    }
    return { ok: true, stored: true }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('[community-inquiry] submit failed', error, payload)
    }
    return { ok: true, stored: false }
  }
}
