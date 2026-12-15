import type { VercelRequest, VercelResponse } from '@vercel/node'

import { methodNotAllowed } from './http.js'
import { requireStudioSession } from './studioAuth.js'
import { listStudioSubmissions, type StudioSubmissionListRow } from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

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

function str(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function quoteTotalFromPayload(payload: Record<string, unknown>) {
  const direct = Number(payload.quoteTotal)
  if (Number.isFinite(direct) && direct > 0) return direct
  const quote = payload.quote
  if (quote && typeof quote === 'object' && !Array.isArray(quote)) {
    const nested = Number((quote as Record<string, unknown>).quoteTotal)
    if (Number.isFinite(nested) && nested > 0) return nested
  }
  return null
}

function appointmentFromSubmission(
  row: StudioSubmissionListRow,
): StudioCallAppointment | null {
  const payload = row.payload
  const callDate = str(payload.callDate ?? payload.date)
  const callTime = str(payload.callTime ?? payload.time)
  if (!callDate) return null

  const email = str(payload.email) || str(row.client_email)
  const name = str(payload.name) || 'Client'
  const phone = str(payload.phone)
  const service = str(payload.service) || '—'
  const projectTitle =
    str(row.project_title) ||
    str(payload.businessName) ||
    str(payload.projectTitle) ||
    (name && service ? `${name} — ${service}` : name)

  return {
    id: `${row.kind}:${row.id}`,
    submissionId: row.id,
    source: row.kind === 'schedule_call' ? 'schedule_call' : 'quote_intake',
    name,
    email,
    phone,
    service,
    projectTitle,
    quoteTotal:
      row.quote_total != null
        ? Number(row.quote_total)
        : quoteTotalFromPayload(payload),
    callDate,
    callTime,
    callLabel: [callDate, callTime].filter(Boolean).join(' · '),
    submittedAt: row.created_at,
    comments: str(payload.comments) || str(payload.question) || undefined,
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET'])

  const user = await requireStudioSession(req, res)
  if (!user) return

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio database not configured' })
  }

  try {
    const rows = await listStudioSubmissions({
      kinds: ['project_inquiry', 'schedule_call'],
      limit: 250,
    })

    const appointments = rows
      .map(appointmentFromSubmission)
      .filter((row): row is StudioCallAppointment => row !== null)
      .sort((a, b) => {
        const dateCmp = a.callDate.localeCompare(b.callDate)
        if (dateCmp !== 0) return dateCmp
        return a.callTime.localeCompare(b.callTime)
      })

    return res.status(200).json({ appointments })
  } catch (error) {
    console.error('[api] studio-calls', error)
    return res.status(500).json({ error: 'Could not load calls' })
  }
}