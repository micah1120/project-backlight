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

export async function fetchStudioCalls(
  accessToken: string,
): Promise<StudioCallAppointment[]> {
  const response = await fetch('/api/studio-calls', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (response.status === 401 || response.status === 403) {
    throw new Error('SESSION_EXPIRED')
  }
  if (!response.ok) throw new Error('Could not load calls')
  const data = (await response.json()) as { appointments: StudioCallAppointment[] }
  return data.appointments ?? []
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