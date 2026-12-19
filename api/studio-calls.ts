import type { VercelRequest, VercelResponse } from '@vercel/node'

import {
  callAppointmentCancelledClientEmail,
  callAppointmentUpdatedClientEmail,
  projectIdFromCallPayload,
} from './callAppointmentEmail.js'
import { methodNotAllowed } from './http.js'
import { sendClientEmail } from './notifyStudio.js'
import { requireStudioSession } from './studioAuth.js'
import {
  deleteStudioCallSubmission,
  getStudioSubmissionById,
  insertSubmission,
  listStudioSubmissions,
  updateStudioCallSubmission,
  type StudioSubmissionListRow,
} from './studioDb.js'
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

function callAppointmentDedupeKey(appt: StudioCallAppointment) {
  return `${appt.email.trim().toLowerCase()}|${appt.callDate}|${appt.callTime}`
}

function callAppointmentRank(appt: StudioCallAppointment) {
  return appt.source === 'quote_intake' ? 2 : 1
}

/** Same slot from quote intake + schedule-call (or double submit) → one calendar row. */
export function dedupeCallAppointments(
  appointments: StudioCallAppointment[],
) {
  const byKey = new Map<string, StudioCallAppointment>()
  for (const appt of appointments) {
    const key = callAppointmentDedupeKey(appt)
    const existing = byKey.get(key)
    if (!existing) {
      byKey.set(key, appt)
      continue
    }
    const replace =
      callAppointmentRank(appt) > callAppointmentRank(existing) ||
      (callAppointmentRank(appt) === callAppointmentRank(existing) &&
        appt.submittedAt > existing.submittedAt)
    if (replace) byKey.set(key, appt)
  }
  return [...byKey.values()]
}

export function appointmentFromSubmission(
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

function isIsoDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function parseCallPatch(body: Record<string, unknown>) {
  const patch: {
    callDate?: string
    callTime?: string
    name?: string
    email?: string
    phone?: string
    service?: string
    comments?: string
  } = {}

  if (typeof body.callDate === 'string') {
    const callDate = body.callDate.trim()
    if (!isIsoDate(callDate)) {
      return { error: 'Invalid call date' as const }
    }
    patch.callDate = callDate
  }
  if (typeof body.callTime === 'string') patch.callTime = body.callTime.trim()
  if (typeof body.name === 'string') patch.name = body.name.trim()
  if (typeof body.email === 'string') patch.email = body.email.trim()
  if (typeof body.phone === 'string') patch.phone = body.phone.trim()
  if (typeof body.service === 'string') patch.service = body.service.trim()
  if (typeof body.comments === 'string') patch.comments = body.comments.trim()

  if (Object.keys(patch).length === 0) {
    return { error: 'No fields to update' as const }
  }

  return { patch }
}

function submissionIdFromQuery(req: VercelRequest) {
  const rawId = req.query.id
  return typeof rawId === 'string' ? rawId.trim() : ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireStudioSession(req, res)
  if (!user) return

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio database not configured' })
  }

  if (req.method === 'GET') {
    try {
      const rows = await listStudioSubmissions({
        kinds: ['project_inquiry', 'schedule_call'],
        limit: 250,
      })

      const appointments = dedupeCallAppointments(
        rows
          .map(appointmentFromSubmission)
          .filter((row): row is StudioCallAppointment => row !== null),
      ).sort((a, b) => {
        const dateCmp = a.callDate.localeCompare(b.callDate)
        if (dateCmp !== 0) return dateCmp
        return a.callTime.localeCompare(b.callTime)
      })

      return res.status(200).json({ appointments })
    } catch (error) {
      console.error('[api] studio-calls GET', error)
      return res.status(500).json({ error: 'Could not load calls' })
    }
  }

  if (req.method === 'POST') {
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {}
    const callDate = typeof body.callDate === 'string' ? body.callDate.trim() : ''
    if (!/^\d{4}-\d{2}-\d{2}$/.test(callDate)) {
      return res.status(400).json({ error: 'Call date is required' })
    }
    const callTime = typeof body.callTime === 'string' ? body.callTime.trim() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const service = typeof body.service === 'string' ? body.service.trim() : ''
    const comments = typeof body.comments === 'string' ? body.comments.trim() : ''
    const projectTitle =
      (typeof body.projectTitle === 'string' && body.projectTitle.trim()) ||
      (name && service ? `${name} — ${service}` : name || 'Scheduled call')

    try {
      const saved = await insertSubmission({
        kind: 'schedule_call',
        clientEmail: email || undefined,
        projectTitle,
        payload: {
          name,
          email,
          phone,
          service,
          comments,
          question: comments,
          callDate,
          callTime,
          date: callDate,
          time: callTime,
        },
      })
      if (!saved.stored) {
        return res.status(503).json({ error: 'Studio database not configured' })
      }
      return res.status(200).json({ ok: true, id: saved.id })
    } catch (error) {
      console.error('[api] studio-calls POST', error)
      return res.status(500).json({ error: 'Could not create appointment' })
    }
  }

  if (req.method === 'PATCH') {
    const id = submissionIdFromQuery(req)
    if (!id) return res.status(400).json({ error: 'Submission id required' })

    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {}
    const parsed = parseCallPatch(body)
    if ('error' in parsed) {
      return res.status(400).json({ error: parsed.error })
    }

    try {
      const previousRow = await getStudioSubmissionById(id)
      const previousAppointment = previousRow
        ? appointmentFromSubmission(previousRow)
        : null

      const row = await updateStudioCallSubmission(id, parsed.patch)
      const appointment = appointmentFromSubmission(row)
      if (!appointment) {
        return res.status(400).json({ error: 'Call date is required on the submission' })
      }

      if (appointment.email.includes('@')) {
        const mail = callAppointmentUpdatedClientEmail({
          name: appointment.name,
          email: appointment.email,
          projectTitle: appointment.projectTitle,
          projectId: projectIdFromCallPayload(row.payload),
          service: appointment.service,
          previousLabel: previousAppointment?.callLabel ?? '—',
          newLabel: appointment.callLabel,
        })
        void sendClientEmail(mail.to, {
          subject: mail.subject,
          text: mail.text,
        })
      }

      return res.status(200).json({ appointment })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      if (message === 'NOT_FOUND' || message === 'NOT_CALL_SUBMISSION') {
        return res.status(404).json({ error: 'Appointment not found' })
      }
      console.error('[api] studio-calls PATCH', error)
      return res.status(500).json({ error: 'Could not update appointment' })
    }
  }

  if (req.method === 'DELETE') {
    const id = submissionIdFromQuery(req)
    if (!id) return res.status(400).json({ error: 'Submission id required' })

    try {
      const previousRow = await getStudioSubmissionById(id)
      const previousAppointment = previousRow
        ? appointmentFromSubmission(previousRow)
        : null

      await deleteStudioCallSubmission(id)

      if (previousAppointment?.email.includes('@')) {
        const mail = callAppointmentCancelledClientEmail({
          name: previousAppointment.name,
          email: previousAppointment.email,
          projectTitle: previousAppointment.projectTitle,
          projectId: previousRow
            ? projectIdFromCallPayload(previousRow.payload)
            : undefined,
          service: previousAppointment.service,
          whenLabel: previousAppointment.callLabel,
        })
        void sendClientEmail(mail.to, {
          subject: mail.subject,
          text: mail.text,
        })
      }

      return res.status(200).json({ ok: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      if (message === 'NOT_FOUND' || message === 'NOT_CALL_SUBMISSION') {
        return res.status(404).json({ error: 'Appointment not found' })
      }
      console.error('[api] studio-calls DELETE', error)
      return res.status(500).json({ error: 'Could not delete appointment' })
    }
  }

  return methodNotAllowed(res, ['GET', 'POST', 'PATCH', 'DELETE'])
}