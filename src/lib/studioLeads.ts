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

export type StudioLeadInput = {
  source?: 'contact' | 'schedule_call'
  name?: string
  email?: string
  phone?: string
  message?: string
  businessName?: string
  service?: string
  callDate?: string
  callTime?: string
}

export async function createStudioLead(
  accessToken: string,
  input: StudioLeadInput,
): Promise<void> {
  const response = await fetch('/api/studio-leads', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  })
  if (response.status === 401 || response.status === 403) {
    throw new Error('SESSION_EXPIRED')
  }
  if (!response.ok) throw new Error('Could not create lead')
}

export async function updateStudioLead(
  accessToken: string,
  submissionId: string,
  input: StudioLeadInput,
): Promise<void> {
  const response = await fetch(
    `/api/studio-leads?id=${encodeURIComponent(submissionId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    },
  )
  if (response.status === 401 || response.status === 403) {
    throw new Error('SESSION_EXPIRED')
  }
  if (!response.ok) throw new Error('Could not update lead')
}

export async function deleteStudioLead(
  accessToken: string,
  submissionId: string,
): Promise<void> {
  const response = await fetch(
    `/api/studio-leads?id=${encodeURIComponent(submissionId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  )
  if (response.status === 401 || response.status === 403) {
    throw new Error('SESSION_EXPIRED')
  }
  if (!response.ok) throw new Error('Could not delete lead')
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