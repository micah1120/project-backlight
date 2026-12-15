import type { ContactFormValues } from '@/lib/schemas/contact'

export async function submitContactForm(
  values: ContactFormValues,
): Promise<{ ok: boolean; status?: number }> {
  try {
    const response = await fetch('/api/submit-contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (response.status === 503) return { ok: false, status: 503 }
    if (!response.ok) return { ok: false, status: response.status }
    return { ok: true }
  } catch {
    return { ok: false, status: 0 }
  }
}