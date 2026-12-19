export type StudioCallAppointment = {
  id: string
  submissionId: string
  source: 'quote_intake' | 'schedule_call'
  name: string
  email: string
  phone: string
  service: string
  projectTitle: string
  quoteTotal: number | null
  callDate: string
  callTime: string
  callLabel: string
  submittedAt: string
  comments?: string
}

export type StudioCallPatch = {
  callDate?: string
  callTime?: string
  name?: string
  email?: string
  phone?: string
  service?: string
  comments?: string
}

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

export async function fetchStudioCalls(
  accessToken: string,
): Promise<StudioCallAppointment[]> {
  const response = await studioFetch(accessToken, '/api/studio-calls')
  if (!response.ok) throw new Error('Could not load calls')
  const data = (await response.json()) as { appointments: StudioCallAppointment[] }
  return data.appointments ?? []
}

export async function createStudioCall(
  accessToken: string,
  input: StudioCallPatch & { projectTitle?: string },
): Promise<void> {
  const response = await studioFetch(accessToken, '/api/studio-calls', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) throw new Error('Could not create appointment')
}

export async function updateStudioCall(
  accessToken: string,
  submissionId: string,
  patch: StudioCallPatch,
): Promise<StudioCallAppointment> {
  const id = encodeURIComponent(submissionId)
  const response = await studioFetch(
    accessToken,
    `/api/studio-calls?id=${id}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    },
  )
  if (!response.ok) throw new Error('Could not update appointment')
  const data = (await response.json()) as { appointment: StudioCallAppointment }
  return data.appointment
}

export async function deleteStudioCall(
  accessToken: string,
  submissionId: string,
): Promise<void> {
  const id = encodeURIComponent(submissionId)
  const response = await studioFetch(
    accessToken,
    `/api/studio-calls?id=${id}`,
    { method: 'DELETE' },
  )
  if (!response.ok) throw new Error('Could not delete appointment')
}

export function formatCallDayHeading(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  const date = new Date(y, m - 1, d, 12, 0, 0)
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function groupAppointmentsByDate(appointments: StudioCallAppointment[]) {
  const map = new Map<string, StudioCallAppointment[]>()
  for (const row of appointments) {
    const list = map.get(row.callDate) ?? []
    list.push(row)
    map.set(row.callDate, list)
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
}