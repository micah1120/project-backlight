import type { StudioClientDetail } from '@/lib/studioTypes'

async function studioFetch(
  accessToken: string,
  path: string,
  init?: RequestInit,
) {
  const response = await fetch(path, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers ?? {}),
    },
  })
  if (response.status === 401 || response.status === 403) {
    throw new Error('SESSION_EXPIRED')
  }
  return response
}

export async function fetchStudioClient(
  accessToken: string,
  projectId: string,
): Promise<StudioClientDetail> {
  const id = encodeURIComponent(projectId.trim())
  const response = await studioFetch(
    accessToken,
    `/api/studio-client?id=${id}`,
  )
  if (response.status === 404) {
    throw new Error('NOT_FOUND')
  }
  if (!response.ok) throw new Error('Could not load client')
  const data = (await response.json()) as { project: StudioClientDetail }
  return data.project
}

export type StudioClientUpdateInput = {
  email?: string
  projectTitle?: string
  quoteTotal?: number
  name?: string
  phone?: string
  businessName?: string
  serviceType?: string
  setupFee?: number
  depositDue?: number
  estimatedTimeline?: string
  amountPaid?: number
  liveSiteUrl?: string | null
  pipelineStage?: string | null
  clientDashboardNa?: boolean
}

export async function updateStudioClient(
  accessToken: string,
  projectId: string,
  patch: StudioClientUpdateInput,
): Promise<StudioClientDetail> {
  const id = encodeURIComponent(projectId.trim())
  const response = await studioFetch(accessToken, `/api/studio-client?id=${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  })
  if (!response.ok) throw new Error('Could not update client')
  const data = (await response.json()) as { project: StudioClientDetail }
  return data.project
}

export type StudioClientCreateInput = {
  email: string
  projectTitle: string
  quoteTotal?: number
  name?: string
  phone?: string
  businessName?: string
  serviceType?: string
}

export async function createStudioClient(
  accessToken: string,
  input: StudioClientCreateInput,
): Promise<{ projectId: string }> {
  const response = await studioFetch(accessToken, '/api/studio-client', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new Error('Could not create project')
  return (await response.json()) as { projectId: string }
}

export async function deleteStudioSubmission(
  accessToken: string,
  submissionId: string,
): Promise<void> {
  const id = encodeURIComponent(submissionId.trim())
  const response = await studioFetch(
    accessToken,
    `/api/studio-submissions?id=${id}`,
    { method: 'DELETE' },
  )
  if (!response.ok) throw new Error('Could not delete submission')
}

export async function deleteStudioClient(
  accessToken: string,
  projectId: string,
): Promise<void> {
  const id = encodeURIComponent(projectId.trim())
  const response = await studioFetch(accessToken, `/api/studio-client?id=${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw new Error('Could not delete client')
}