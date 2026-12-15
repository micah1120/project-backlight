import {
  clientBookEntriesFromDashboardClients,
  mergeClientBookEntries,
} from '@/lib/clientBookFromDashboard'
import { fetchStudioDashboard } from '@/lib/studioDashboard'
import type { ClientBookEntry } from '@/lib/studioTypes'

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

export async function fetchClientBook(
  accessToken: string,
): Promise<ClientBookEntry[]> {
  const dashboard = await fetchStudioDashboard(accessToken, '')
  const fromProjects = clientBookEntriesFromDashboardClients(
    dashboard.clients,
  )

  try {
    const response = await studioFetch(accessToken, '/api/studio-client-book')
    if (response.ok) {
      const data = (await response.json()) as { entries?: ClientBookEntry[] }
      const fromBookApi = data.entries ?? []
      if (fromBookApi.length > 0) {
        return mergeClientBookEntries(fromProjects, fromBookApi)
      }
    }
  } catch {
    /* use projects list only */
  }

  return fromProjects
}

export type ClientBookInput = {
  name: string
  email?: string
  phone?: string
  businessName?: string
  notes?: string
  status?: ClientBookEntry['status']
  milestoneStage?: ClientBookEntry['milestoneStage']
}

export async function createClientBookEntry(
  accessToken: string,
  input: ClientBookInput,
): Promise<string> {
  const response = await studioFetch(accessToken, '/api/studio-client-book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new Error('Could not add contact')
  const data = (await response.json()) as { id: string }
  return data.id
}

export async function updateClientBookEntry(
  accessToken: string,
  bookId: string,
  input: Partial<ClientBookInput>,
): Promise<void> {
  const id = encodeURIComponent(bookId)
  const response = await studioFetch(
    accessToken,
    `/api/studio-client-book?id=${id}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
  )
  if (!response.ok) throw new Error('Could not update contact')
}

export async function deleteClientBookEntry(
  accessToken: string,
  bookId: string,
): Promise<void> {
  const id = encodeURIComponent(bookId)
  const response = await studioFetch(
    accessToken,
    `/api/studio-client-book?id=${id}`,
    { method: 'DELETE' },
  )
  if (!response.ok) throw new Error('Could not delete contact')
}

/** Create a book row when editing notes for a contact that only exists on projects. */
export async function ensureClientBookEntry(
  accessToken: string,
  entry: ClientBookEntry,
  patch: Partial<ClientBookInput>,
): Promise<string> {
  if (entry.bookId) {
    await updateClientBookEntry(accessToken, entry.bookId, patch)
    return entry.bookId
  }
  return createClientBookEntry(accessToken, {
    name: patch.name ?? entry.name,
    email: patch.email ?? (entry.email || undefined),
    phone: patch.phone ?? (entry.phone || undefined),
    businessName: patch.businessName ?? entry.businessName,
    notes: patch.notes ?? entry.notes,
    status: patch.status ?? entry.status,
    milestoneStage: patch.milestoneStage ?? entry.milestoneStage,
  })
}

export async function setClientBookMilestone(
  accessToken: string,
  entry: ClientBookEntry,
  milestoneStage: ClientBookEntry['milestoneStage'],
): Promise<void> {
  await ensureClientBookEntry(accessToken, entry, { milestoneStage })
}