export type StudioLead = {
  id: string
  name: string
  email: string
  phone: string
  businessName?: string
  serviceType?: string
  projectTitle: string
  quoteTotal: number
  depositDue?: number
  amountPaid: number
  milestone: string
  milestoneLabel: string
  updatedAt?: string
  createdAt?: string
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