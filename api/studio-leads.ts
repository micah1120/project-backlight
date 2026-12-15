import type { VercelRequest, VercelResponse } from '@vercel/node'

import { methodNotAllowed } from './http.js'
import { requireStudioSession } from './studioAuth.js'
import {
  listStudioSubmissions,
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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET'])

  const user = await requireStudioSession(req, res)
  if (!user) return

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio database not configured' })
  }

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
    console.error('[api] studio-leads', error)
    return res.status(500).json({ error: 'Could not load leads' })
  }
}