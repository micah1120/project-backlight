export type StudioDashboardClient = {
  id: string
  email: string
  projectTitle: string
  quoteTotal: number
  amountPaid?: number
  amountOwed: number
  name: string
  phone: string
  businessName?: string
  serviceType?: string
  depositDue?: number
  milestone: string
  milestoneLabel: string
  milestoneStage?: 'pending' | 'in_progress' | 'completed'
  hasSignedAgreement?: boolean
  pipelineStage?: string | null
  signedAgreement?: unknown
  updatedAt?: string
}

export type StudioDashboardData = {
  clients: StudioDashboardClient[]
  stripe: {
    availableUsd: number
    pendingUsd: number
    currency: string
  } | null
  viewerEmail?: string
}

export async function fetchStudioDashboard(
  accessToken: string,
  query?: string,
): Promise<StudioDashboardData> {
  const params = new URLSearchParams()
  if (query?.trim()) params.set('q', query.trim())
  const suffix = params.toString() ? `?${params.toString()}` : ''
  const response = await fetch(`/api/studio-dashboard${suffix}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (response.status === 401 || response.status === 403) {
    throw new Error('SESSION_EXPIRED')
  }
  if (!response.ok) {
    let detail = ''
    try {
      const body = (await response.json()) as { error?: string }
      if (body?.error) detail = body.error
    } catch {
      /* ignore */
    }
    if (response.status === 503 && detail) {
      throw new Error(`STUDIO_BACKEND: ${detail}`)
    }
    throw new Error(detail ? `Could not load dashboard (${detail})` : 'Could not load dashboard')
  }
  return (await response.json()) as StudioDashboardData
}