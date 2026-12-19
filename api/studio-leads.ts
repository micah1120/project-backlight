import type { VercelRequest, VercelResponse } from '@vercel/node'

import { methodNotAllowed } from './http.js'
import { requireStudioSession } from './studioAuth.js'
import {
  deleteStudioLeadSubmission,
  insertSubmission,
  listStudioSubmissions,
  updateStudioLeadSubmission,
  type StudioSubmissionListRow,
} from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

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

function str(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function quoteTotalFromRow(
  row: StudioSubmissionListRow,
  payload: Record<string, unknown>,
) {
  if (row.quote_total != null && Number(row.quote_total) > 0) {
    return Number(row.quote_total)
  }
  const direct = Number(payload.quoteTotal)
  if (Number.isFinite(direct) && direct > 0) return direct
  const quote = payload.quote
  if (quote && typeof quote === 'object' && !Array.isArray(quote)) {
    const nested = Number((quote as Record<string, unknown>).quoteTotal)
    if (Number.isFinite(nested) && nested > 0) return nested
  }
  return null
}

function projectIdFromPayload(payload: Record<string, unknown>) {
  const raw = payload.clientProjectId ?? payload.projectId
  return typeof raw === 'string' && raw.trim() ? raw.trim() : undefined
}

function inquiryContactLookup(rows: StudioSubmissionListRow[]) {
  const phoneByEmail = new Map<string, string>()
  const businessByEmail = new Map<string, string>()
  for (const row of rows) {
    if (row.kind !== 'project_inquiry') continue
    const payload = row.payload
    const email = str(payload.email).toLowerCase()
    if (!email) continue
    const phone = str(payload.phone)
    if (phone && !phoneByEmail.has(email)) phoneByEmail.set(email, phone)
    const business = str(payload.businessName)
    if (business && !businessByEmail.has(email)) {
      businessByEmail.set(email, business)
    }
  }
  return { phoneByEmail, businessByEmail }
}

function leadFromSubmission(
  row: StudioSubmissionListRow,
  inquiryLookup: ReturnType<typeof inquiryContactLookup>,
): StudioLead | null {
  if (row.kind !== 'schedule_call' && row.kind !== 'contact') return null

  const payload = row.payload
  const email = str(payload.email) || str(row.client_email)
  const emailKey = email.toLowerCase()
  const name = str(payload.name) || (email ? email.split('@')[0] : 'Lead')
  let phone = str(payload.phone)
  if (!phone && emailKey) {
    phone = inquiryLookup.phoneByEmail.get(emailKey) ?? ''
  }
  const businessName =
    str(payload.businessName) ||
    (emailKey ? inquiryLookup.businessByEmail.get(emailKey) : '') ||
    undefined
  const service = str(payload.service)
  const projectId = projectIdFromPayload(payload)

  if (row.kind === 'contact') {
    const message = str(payload.message)
    return {
      id: `contact:${row.id}`,
      submissionId: row.id,
      source: 'contact',
      sourceLabel: 'Contact form',
      name,
      email,
      phone,
      businessName,
      projectTitle: message
        ? `Contact — ${name}`
        : `Contact — ${name || email || 'Message'}`,
      message: message || undefined,
      quoteTotal: null,
      projectId,
      createdAt: row.created_at,
    }
  }

  const callDate = str(payload.callDate ?? payload.date)
  const callTime = str(payload.callTime ?? payload.time)
  const callLabel = [callDate, callTime].filter(Boolean).join(' · ')
  const question = str(payload.question) || str(payload.comments)
  const projectTitle =
    str(row.project_title) ||
    (service ? `${name} — ${service}` : name) ||
    'Schedule a call'

  return {
    id: `schedule_call:${row.id}`,
    submissionId: row.id,
    source: 'schedule_call',
    sourceLabel: 'Scheduled call',
    name,
    email,
    phone,
    businessName,
    serviceType: service || undefined,
    projectTitle,
    message: question || undefined,
    callLabel: callLabel || undefined,
    quoteTotal: quoteTotalFromRow(row, payload),
    projectId,
    createdAt: row.created_at,
  }
}

function submissionIdFromQuery(req: VercelRequest) {
  const raw = req.query.id
  return typeof raw === 'string' ? raw.trim() : ''
}

function bodyRecord(req: VercelRequest) {
  return req.body && typeof req.body === 'object'
    ? (req.body as Record<string, unknown>)
    : {}
}

function leadPatchFromBody(body: Record<string, unknown>) {
  const patch: {
    name?: string
    email?: string
    phone?: string
    message?: string
    businessName?: string
    service?: string
    callDate?: string
    callTime?: string
  } = {}
  if (typeof body.name === 'string') patch.name = body.name.trim()
  if (typeof body.email === 'string') patch.email = body.email.trim()
  if (typeof body.phone === 'string') patch.phone = body.phone.trim()
  if (typeof body.message === 'string') patch.message = body.message.trim()
  if (typeof body.businessName === 'string') {
    patch.businessName = body.businessName.trim()
  }
  if (typeof body.service === 'string') patch.service = body.service.trim()
  if (typeof body.callDate === 'string') patch.callDate = body.callDate.trim()
  if (typeof body.callTime === 'string') patch.callTime = body.callTime.trim()
  return patch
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
        kinds: ['schedule_call', 'contact', 'project_inquiry'],
        limit: 300,
      })

      const leadRows = rows.filter(
        (row) => row.kind === 'schedule_call' || row.kind === 'contact',
      )
      const inquiryLookup = inquiryContactLookup(rows)

      const leads = leadRows
        .map((row) => leadFromSubmission(row, inquiryLookup))
        .filter((row): row is StudioLead => row !== null)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

      return res.status(200).json({ leads })
    } catch (error) {
      console.error('[api] studio-leads GET', error)
      return res.status(500).json({ error: 'Could not load leads' })
    }
  }

  if (req.method === 'POST') {
    const body = bodyRecord(req)
    const source = body.source === 'schedule_call' ? 'schedule_call' : 'contact'
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const phone = typeof body.phone === 'string' ? body.phone.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    const businessName =
      typeof body.businessName === 'string' ? body.businessName.trim() : ''
    const service = typeof body.service === 'string' ? body.service.trim() : ''
    const callDate =
      typeof body.callDate === 'string' ? body.callDate.trim() : ''
    const callTime =
      typeof body.callTime === 'string' ? body.callTime.trim() : ''

    if (!name && !email) {
      return res.status(400).json({ error: 'Name or email is required' })
    }
    if (source === 'schedule_call' && !/^\d{4}-\d{2}-\d{2}$/.test(callDate)) {
      return res.status(400).json({ error: 'Call date is required' })
    }

    try {
      const saved = await insertSubmission({
        kind: source,
        clientEmail: email || undefined,
        projectTitle: businessName || name || undefined,
        payload: {
          name,
          email,
          phone,
          message,
          question: message,
          comments: message,
          businessName,
          service,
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
      console.error('[api] studio-leads POST', error)
      return res.status(500).json({ error: 'Could not create lead' })
    }
  }

  if (req.method === 'PATCH') {
    const id = submissionIdFromQuery(req)
    if (!id) return res.status(400).json({ error: 'Lead id required' })
    const patch = leadPatchFromBody(bodyRecord(req))
    if (Object.keys(patch).length === 0) {
      return res.status(400).json({ error: 'No fields to update' })
    }
    try {
      await updateStudioLeadSubmission(id, patch)
      return res.status(200).json({ ok: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      if (message === 'NOT_FOUND' || message === 'NOT_LEAD') {
        return res.status(404).json({ error: 'Lead not found' })
      }
      console.error('[api] studio-leads PATCH', error)
      return res.status(500).json({ error: 'Could not update lead' })
    }
  }

  if (req.method === 'DELETE') {
    const id = submissionIdFromQuery(req)
    if (!id) return res.status(400).json({ error: 'Lead id required' })
    try {
      await deleteStudioLeadSubmission(id)
      return res.status(200).json({ ok: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      if (message === 'NOT_FOUND' || message === 'NOT_LEAD') {
        return res.status(404).json({ error: 'Lead not found' })
      }
      console.error('[api] studio-leads DELETE', error)
      return res.status(500).json({ error: 'Could not delete lead' })
    }
  }

  return methodNotAllowed(res, ['GET', 'POST', 'PATCH', 'DELETE'])
}