export type StudioLead = {
  id: string
  submissionId: string
  source: 'schedule_call' | 'contact'
  sourceLabel: string
  name: string
  email: string
  phone: string
  businessName?: string
  serviceType?: string
  projectTitle: string
  message?: string
  callLabel?: string
  quoteTotal: number | null
  projectId?: string
  createdAt: string
}

export async function fetchStudioLeads(
  accessToken: string,
): Promise<StudioLead[]> {
  const response = await fetch('/api/studio-leads', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (response.status === 401 || response.status === 403) {
    throw new Error('SESSION_EXPIRED')
  }
  if (!response.ok) throw new Error('Could not load leads')
  const data = (await response.json()) as { leads: StudioLead[] }
  return data.leads ?? []
}

export function formatLeadSubmittedAt(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}