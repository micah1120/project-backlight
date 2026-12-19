import { createClientProjectId } from './clientProjectId.js'
import { parsePipelineStage } from './studioPipeline.js'
import {
  bookStageFromProjectRow,
  maxBookStage,
  type BookMilestoneStage,
} from './studioBookMilestone.js'
import { getSupabaseAdmin } from './supabaseAdmin.js'

/** Stored on client_projects.signed_agreement — kept local so API handlers don't import frontend @/ modules. */
export type SignedAgreement = {
  signedAt: string
  signedFullName: string
  receiptId: string
  signatureDataUrl?: string
  setupFee: number
  estimatedTimeline: string
  quoteLineItems: { id: string; label: string; price: number }[]
  carePlanName: string
  carePlanMonthly: number
  carePlanId?: string
}

export type ClientProjectRow = {
  id: string
  email: string
  project_title: string
  quote_total: number
  name: string | null
  phone: string | null
  business_name: string | null
  service_type: string | null
  setup_fee: number | null
  deposit_due: number | null
  estimated_timeline: string | null
  quote_line_items: unknown
  amount_paid: number | null
  signed_agreement: unknown
  live_site_url?: string | null
  pipeline_stage?: string | null
  client_dashboard_na?: boolean | null
  updated_at: string
}

function normalizeProjectId(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, '')
}

export async function insertSubmission(input: {
  kind: string
  payload: Record<string, unknown>
  clientEmail?: string
  projectTitle?: string
  quoteTotal?: number
}) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const { data, error } = await supabase
    .from('studio_submissions')
    .insert({
      kind: input.kind,
      payload: input.payload,
      client_email: input.clientEmail ?? null,
      project_title: input.projectTitle ?? null,
      quote_total: input.quoteTotal ?? null,
    })
    .select('id')
    .single()

  if (error) {
    console.error('[studio-db] insert submission', error)
    throw error
  }

  return { stored: true as const, id: data.id as string }
}

export async function getClientProjectById(id: string) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return null

  const normalized = normalizeProjectId(id)
  if (!normalized) return null

  const { data, error } = await supabase
    .from('client_projects')
    .select('*')
    .eq('id', normalized)
    .maybeSingle()

  if (error || !data) return null
  return data as ClientProjectRow
}

export async function upsertClientProject(input: {
  id?: string
  email: string
  projectTitle: string
  quoteTotal: number
  name?: string
  phone?: string
  businessName?: string
  serviceType?: string
  setupFee?: number
  depositDue?: number
  estimatedTimeline?: string
  quoteLineItems?: unknown[]
  signedAgreement?: SignedAgreement
}) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const requestedId = input.id ? normalizeProjectId(input.id) : ''
  const existingById = requestedId
    ? await getClientProjectById(requestedId)
    : null
  // When the browser assigns a project ID, always keep it so email, lookup, and DB match.
  const existingByTitle =
    requestedId || existingById
      ? null
      : await lookupClientProject(input.email, input.projectTitle)
  const id =
    requestedId ||
    existingById?.id ||
    existingByTitle?.id ||
    createClientProjectId()

  const row: Record<string, unknown> = {
    id,
    email: input.email.trim(),
    project_title: input.projectTitle.trim(),
    quote_total: input.quoteTotal,
    name: input.name ?? null,
    phone: input.phone ?? null,
    business_name: input.businessName ?? null,
    service_type: input.serviceType ?? null,
    setup_fee: input.setupFee ?? null,
    deposit_due: input.depositDue ?? null,
    estimated_timeline: input.estimatedTimeline ?? null,
    quote_line_items: input.quoteLineItems ?? [],
    updated_at: new Date().toISOString(),
  }
  if (input.signedAgreement) row.signed_agreement = input.signedAgreement

  const { error } = await supabase.from('client_projects').upsert(row, {
    onConflict: 'id',
  })

  if (error) {
    console.error('[studio-db] upsert client_projects', error)
    throw error
  }

  const savedRow = await getClientProjectById(id)
  if (savedRow) {
    try {
      await syncClientBookFromProject(savedRow)
    } catch (syncError) {
      console.error('[studio-db] sync client_book from project', syncError)
    }
  }

  return { stored: true as const, id }
}

export async function recordStripePayment(input: {
  stripeSessionId: string
  receiptId?: string | null
  amountCents?: number | null
  currency?: string
  clientEmail?: string | null
  projectTitle?: string | null
  metadata?: Record<string, unknown>
}) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const { error } = await supabase.from('studio_payments').upsert(
    {
      stripe_session_id: input.stripeSessionId,
      receipt_id: input.receiptId ?? null,
      amount_cents: input.amountCents ?? null,
      currency: input.currency ?? 'usd',
      client_email: input.clientEmail ?? null,
      project_title: input.projectTitle ?? null,
      metadata: input.metadata ?? {},
    },
    { onConflict: 'stripe_session_id' },
  )

  if (error) {
    console.error('[studio-db] record payment', error)
    throw error
  }

  return { stored: true as const }
}

/**
 * Record a Stripe payment once, then add it to the project's amount paid.
 * A repeated webhook for the same session does not add the amount again.
 */
export async function applyStripePayment(input: {
  stripeSessionId: string
  receiptId?: string | null
  amountCents?: number | null
  currency?: string
  clientEmail?: string | null
  projectTitle?: string | null
  projectId?: string | null
  metadata?: Record<string, unknown>
}) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const, applied: false as const }

  const { error } = await supabase.from('studio_payments').insert({
    stripe_session_id: input.stripeSessionId,
    receipt_id: input.receiptId ?? null,
    amount_cents: input.amountCents ?? null,
    currency: input.currency ?? 'usd',
    client_email: input.clientEmail ?? null,
    project_title: input.projectTitle ?? null,
    metadata: input.metadata ?? {},
  })

  if (error) {
    if (error.code === '23505') {
      return { stored: true as const, applied: false as const }
    }
    console.error('[studio-db] record payment', error)
    throw error
  }

  const projectId = input.projectId?.trim()
  const amountCents = input.amountCents ?? 0
  if (projectId && amountCents > 0) {
    const row = await getClientProjectById(projectId)
    if (row) {
      const next =
        Math.round((Number(row.amount_paid ?? 0) + amountCents / 100) * 100) /
        100
      const { error: paidError } = await supabase
        .from('client_projects')
        .update({
          amount_paid: next,
          updated_at: new Date().toISOString(),
        })
        .eq('id', row.id)
      if (paidError) {
        console.error('[studio-db] add amount paid', paidError)
        throw paidError
      }
      const updated = await getClientProjectById(projectId)
      if (updated) {
        try {
          await syncClientBookFromProject(updated)
        } catch (syncError) {
          console.error('[studio-db] sync client_book after payment', syncError)
        }
      }
    }
  }

  return { stored: true as const, applied: true as const }
}

export type ClientBookRow = {
  id: string
  name: string
  email: string | null
  phone: string | null
  business_name: string | null
  notes: string | null
  status: string
  milestone_stage?: string | null
  created_at: string
  updated_at: string
}

async function findClientBookByEmail(email: string) {
  const supabase = getSupabaseAdmin()
  if (!supabase || !email.trim()) return null

  const { data, error } = await supabase
    .from('client_book')
    .select('*')
    .ilike('email', email.trim())
    .order('updated_at', { ascending: false })
    .limit(1)

  if (error) {
    if (error.code === '42P01') return null
    console.warn('[studio-db] find client_book by email', error.message)
    return null
  }
  return (data?.[0] as ClientBookRow | undefined) ?? null
}

/** Keep client_book in sync when a site quote or signed agreement saves a project. */
export async function syncClientBookFromProject(row: ClientProjectRow) {
  const supabase = getSupabaseAdmin()
  const email = row.email?.trim()
  if (!supabase || !email) return { stored: false as const }

  const name =
    row.name?.trim() ||
    row.business_name?.trim() ||
    email.split('@')[0] ||
    'Client'
  const autoStage = bookStageFromProjectRow(row)
  const existing = await findClientBookByEmail(email)

  if (!existing) {
    const base = {
      name,
      email,
      phone: row.phone?.trim() || null,
      business_name: row.business_name?.trim() || null,
      status: 'active',
      updated_at: new Date().toISOString(),
    }
    let { error } = await supabase.from('client_book').insert({
      ...base,
      milestone_stage: autoStage,
    })
    if (error?.code === '42703') {
      ;({ error } = await supabase.from('client_book').insert(base))
    }
    if (error) {
      if (error.code === '42P01') return { stored: false as const }
      console.warn('[studio-db] sync client_book insert', error.message)
      return { stored: false as const }
    }
    return { stored: true as const, created: true as const }
  }

  let milestoneStage = (existing.milestone_stage as BookMilestoneStage) || 'pending'
  milestoneStage = maxBookStage(milestoneStage, autoStage)
  if (milestoneStage === 'pending' && row.signed_agreement != null) {
    milestoneStage = maxBookStage(milestoneStage, 'in_progress')
  }

  const patch = {
    name: name || existing.name,
    phone: row.phone?.trim() || existing.phone,
    business_name: row.business_name?.trim() || existing.business_name,
    updated_at: new Date().toISOString(),
  }
  let { error } = await supabase
    .from('client_book')
    .update({ ...patch, milestone_stage: milestoneStage })
    .eq('id', existing.id)

  if (error?.code === '42703') {
    ;({ error } = await supabase.from('client_book').update(patch).eq('id', existing.id))
  }

  if (error) {
    if (error.code === '42P01') return { stored: false as const }
    console.warn('[studio-db] sync client_book update', error.message)
    return { stored: false as const }
  }

  return { stored: true as const, created: false as const }
}

export async function listClientBookRows() {
  const supabase = getSupabaseAdmin()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('client_book')
    .select('*')
    .order('updated_at', { ascending: false })

  if (error) {
    console.warn('[studio-db] list client_book', error.message)
    return []
  }

  return (data ?? []) as ClientBookRow[]
}

export async function insertClientBookRow(input: {
  name: string
  email?: string
  phone?: string
  businessName?: string
  notes?: string
  status?: string
  milestoneStage?: BookMilestoneStage
}) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const base = {
    name: input.name.trim(),
    email: input.email?.trim() || null,
    phone: input.phone?.trim() || null,
    business_name: input.businessName?.trim() || null,
    notes: input.notes?.trim() || null,
    status: input.status?.trim() || 'active',
    updated_at: new Date().toISOString(),
  }
  let result = await supabase
    .from('client_book')
    .insert({ ...base, milestone_stage: input.milestoneStage ?? 'pending' })
    .select('id')
    .single()

  if (result.error?.code === '42703') {
    result = await supabase.from('client_book').insert(base).select('id').single()
  }

  const { data, error } = result
  if (error) {
    console.error('[studio-db] insert client_book', error)
    throw error
  }

  return { stored: true as const, id: data.id as string }
}

export async function updateClientBookRow(
  id: string,
  input: {
    name?: string
    email?: string
    phone?: string
    businessName?: string
    notes?: string
    status?: string
    milestoneStage?: BookMilestoneStage
  },
) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const row: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  if (input.name !== undefined) row.name = input.name.trim()
  if (input.email !== undefined) row.email = input.email.trim() || null
  if (input.phone !== undefined) row.phone = input.phone.trim() || null
  if (input.businessName !== undefined) {
    row.business_name = input.businessName.trim() || null
  }
  if (input.notes !== undefined) row.notes = input.notes.trim() || null
  if (input.status !== undefined) row.status = input.status.trim()
  if (input.milestoneStage !== undefined) {
    row.milestone_stage = input.milestoneStage
  }

  const { error } = await supabase.from('client_book').update(row).eq('id', id)
  if (error) {
    console.error('[studio-db] update client_book', error)
    throw error
  }

  return { stored: true as const }
}

export async function deleteClientBookRow(id: string) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const { error } = await supabase.from('client_book').delete().eq('id', id)
  if (error) {
    console.error('[studio-db] delete client_book', error)
    throw error
  }

  return { stored: true as const }
}

export async function updateClientProject(
  id: string,
  input: {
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
    quoteLineItems?: unknown[]
    amountPaid?: number
    liveSiteUrl?: string | null
    pipelineStage?: string | null
    clientDashboardNa?: boolean
  },
) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const normalized = normalizeProjectId(id)
  if (!normalized) return { stored: false as const }

  const row: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  if (input.email !== undefined) row.email = input.email.trim()
  if (input.projectTitle !== undefined) {
    row.project_title = input.projectTitle.trim()
  }
  if (input.quoteTotal !== undefined) row.quote_total = input.quoteTotal
  if (input.name !== undefined) row.name = input.name.trim() || null
  if (input.phone !== undefined) row.phone = input.phone.trim() || null
  if (input.businessName !== undefined) {
    row.business_name = input.businessName.trim() || null
  }
  if (input.serviceType !== undefined) {
    row.service_type = input.serviceType.trim() || null
  }
  if (input.setupFee !== undefined) row.setup_fee = input.setupFee
  if (input.depositDue !== undefined) row.deposit_due = input.depositDue
  if (input.estimatedTimeline !== undefined) {
    row.estimated_timeline = input.estimatedTimeline.trim() || null
  }
  if (input.quoteLineItems !== undefined) {
    row.quote_line_items = input.quoteLineItems
  }
  if (input.amountPaid !== undefined) row.amount_paid = input.amountPaid
  if (input.liveSiteUrl !== undefined) {
    row.live_site_url = input.liveSiteUrl?.trim() || null
  }
  if (input.pipelineStage !== undefined) {
    row.pipeline_stage = input.pipelineStage
  }
  if (input.clientDashboardNa !== undefined) {
    row.client_dashboard_na = input.clientDashboardNa
  }

  const { error } = await supabase
    .from('client_projects')
    .update(row)
    .eq('id', normalized)

  if (error) {
    console.error('[studio-db] update client_projects', error)
    throw error
  }

  return { stored: true as const }
}

export async function deleteClientProject(id: string) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const normalized = normalizeProjectId(id)
  if (!normalized) return { stored: false as const }

  const { error } = await supabase
    .from('client_projects')
    .delete()
    .eq('id', normalized)

  if (error) {
    console.error('[studio-db] delete client_projects', error)
    throw error
  }

  return { stored: true as const }
}

export async function listSubmissionsForClient(
  email: string,
  projectTitle?: string,
) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return []

  let query = supabase
    .from('studio_submissions')
    .select('id, kind, created_at, quote_total, payload, project_title')
    .ilike('client_email', email.trim())
    .order('created_at', { ascending: false })
    .limit(40)

  const { data, error } = await query
  if (error) {
    console.error('[studio-db] list submissions', error)
    return []
  }

  const rows = data ?? []
  if (!projectTitle?.trim()) return rows

  const title = projectTitle.trim().toLowerCase()
  return rows.filter(
    (row) =>
      !row.project_title ||
      String(row.project_title).trim().toLowerCase() === title,
  )
}

export type StudioSubmissionListRow = {
  id: string
  kind: string
  created_at: string
  client_email: string | null
  project_title: string | null
  quote_total: number | null
  payload: Record<string, unknown>
}

export async function listStudioSubmissions(input?: {
  kinds?: string[]
  limit?: number
}) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return []

  const limit = input?.limit ?? 200
  let query = supabase
    .from('studio_submissions')
    .select(
      'id, kind, created_at, client_email, project_title, quote_total, payload',
    )
    .order('created_at', { ascending: false })
    .limit(limit)

  if (input?.kinds?.length) {
    query = query.in('kind', input.kinds)
  }

  const { data, error } = await query
  if (error) {
    console.error('[studio-db] list studio submissions', error)
    throw error
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    kind: row.kind,
    created_at: row.created_at,
    client_email: row.client_email,
    project_title: row.project_title,
    quote_total: row.quote_total,
    payload:
      row.payload && typeof row.payload === 'object' && !Array.isArray(row.payload)
        ? (row.payload as Record<string, unknown>)
        : {},
  })) satisfies StudioSubmissionListRow[]
}

export const studioCallSubmissionKinds = [
  'project_inquiry',
  'schedule_call',
] as const

export type StudioCallSubmissionKind = (typeof studioCallSubmissionKinds)[number]

function mapSubmissionListRow(row: {
  id: string
  kind: string
  created_at: string
  client_email: string | null
  project_title: string | null
  quote_total: number | null
  payload: unknown
}): StudioSubmissionListRow {
  return {
    id: row.id,
    kind: row.kind,
    created_at: row.created_at,
    client_email: row.client_email,
    project_title: row.project_title,
    quote_total: row.quote_total,
    payload:
      row.payload && typeof row.payload === 'object' && !Array.isArray(row.payload)
        ? (row.payload as Record<string, unknown>)
        : {},
  }
}

export async function getStudioSubmissionById(id: string) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return null

  const trimmed = id.trim()
  if (!trimmed) return null

  const { data, error } = await supabase
    .from('studio_submissions')
    .select(
      'id, kind, created_at, client_email, project_title, quote_total, payload',
    )
    .eq('id', trimmed)
    .maybeSingle()

  if (error) {
    console.error('[studio-db] get submission', error)
    throw error
  }

  if (!data) return null
  return mapSubmissionListRow(data)
}

export type StudioCallSubmissionPatch = {
  callDate?: string
  callTime?: string
  name?: string
  email?: string
  phone?: string
  service?: string
  comments?: string
}

export async function updateStudioCallSubmission(
  id: string,
  patch: StudioCallSubmissionPatch,
) {
  const row = await getStudioSubmissionById(id)
  if (!row) throw new Error('NOT_FOUND')
  if (
    !(studioCallSubmissionKinds as readonly string[]).includes(row.kind)
  ) {
    throw new Error('NOT_CALL_SUBMISSION')
  }

  const supabase = getSupabaseAdmin()
  if (!supabase) throw new Error('NO_DB')

  const payload = { ...row.payload }
  if (patch.callDate !== undefined) {
    payload.callDate = patch.callDate
    payload.date = patch.callDate
  }
  if (patch.callTime !== undefined) {
    payload.callTime = patch.callTime
    payload.time = patch.callTime
  }
  if (patch.name !== undefined) payload.name = patch.name
  if (patch.phone !== undefined) payload.phone = patch.phone
  if (patch.service !== undefined) payload.service = patch.service
  if (patch.comments !== undefined) {
    payload.comments = patch.comments
    if (row.kind === 'schedule_call') payload.question = patch.comments
  }

  let clientEmail = row.client_email
  if (patch.email !== undefined) {
    payload.email = patch.email
    clientEmail = patch.email || null
  }

  const { data, error } = await supabase
    .from('studio_submissions')
    .update({
      payload,
      client_email: clientEmail,
    })
    .eq('id', id)
    .select(
      'id, kind, created_at, client_email, project_title, quote_total, payload',
    )
    .single()

  if (error) {
    console.error('[studio-db] update call submission', error)
    throw error
  }

  return mapSubmissionListRow(data)
}

const studioLeadKinds = ['contact', 'schedule_call'] as const

export type StudioLeadPatch = {
  name?: string
  email?: string
  phone?: string
  message?: string
  businessName?: string
  service?: string
  callDate?: string
  callTime?: string
}

export async function updateStudioLeadSubmission(
  id: string,
  patch: StudioLeadPatch,
) {
  const row = await getStudioSubmissionById(id)
  if (!row) throw new Error('NOT_FOUND')
  if (!(studioLeadKinds as readonly string[]).includes(row.kind)) {
    throw new Error('NOT_LEAD')
  }

  const supabase = getSupabaseAdmin()
  if (!supabase) throw new Error('NO_DB')

  const payload = { ...row.payload }
  if (patch.name !== undefined) payload.name = patch.name
  if (patch.phone !== undefined) payload.phone = patch.phone
  if (patch.businessName !== undefined) payload.businessName = patch.businessName
  if (patch.service !== undefined) payload.service = patch.service
  if (patch.message !== undefined) {
    payload.message = patch.message
    payload.question = patch.message
    payload.comments = patch.message
  }
  if (patch.callDate !== undefined) {
    payload.callDate = patch.callDate
    payload.date = patch.callDate
  }
  if (patch.callTime !== undefined) {
    payload.callTime = patch.callTime
    payload.time = patch.callTime
  }

  let clientEmail = row.client_email
  if (patch.email !== undefined) {
    payload.email = patch.email
    clientEmail = patch.email || null
  }

  const { error } = await supabase
    .from('studio_submissions')
    .update({
      payload,
      client_email: clientEmail,
    })
    .eq('id', id)

  if (error) {
    console.error('[studio-db] update lead submission', error)
    throw error
  }

  return getStudioSubmissionById(id)
}

export async function deleteStudioSubmission(id: string) {
  const row = await getStudioSubmissionById(id)
  if (!row) throw new Error('NOT_FOUND')

  const supabase = getSupabaseAdmin()
  if (!supabase) throw new Error('NO_DB')

  const { error } = await supabase
    .from('studio_submissions')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('[studio-db] delete submission', error)
    throw error
  }
}

export async function deleteStudioLeadSubmission(id: string) {
  const row = await getStudioSubmissionById(id)
  if (!row) throw new Error('NOT_FOUND')
  if (!(studioLeadKinds as readonly string[]).includes(row.kind)) {
    throw new Error('NOT_LEAD')
  }

  const supabase = getSupabaseAdmin()
  if (!supabase) throw new Error('NO_DB')

  const { error } = await supabase
    .from('studio_submissions')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('[studio-db] delete lead submission', error)
    throw error
  }
}

export async function deleteStudioCallSubmission(id: string) {
  const row = await getStudioSubmissionById(id)
  if (!row) throw new Error('NOT_FOUND')
  if (
    !(studioCallSubmissionKinds as readonly string[]).includes(row.kind)
  ) {
    throw new Error('NOT_CALL_SUBMISSION')
  }

  const supabase = getSupabaseAdmin()
  if (!supabase) throw new Error('NO_DB')

  const { error } = await supabase
    .from('studio_submissions')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('[studio-db] delete call submission', error)
    throw error
  }
}

export async function listPaymentsForClient(email: string, projectId?: string) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return []

  const { data, error } = await supabase
    .from('studio_payments')
    .select(
      'id, created_at, amount_cents, currency, receipt_id, stripe_session_id, metadata',
    )
    .ilike('client_email', email.trim())
    .order('created_at', { ascending: false })
    .limit(40)

  if (error) {
    console.error('[studio-db] list payments', error)
    return []
  }

  const pid = projectId?.trim().toUpperCase()
  return (data ?? []).filter((row) => {
    if (!pid) return true
    const meta = row.metadata as Record<string, unknown> | null
    const metaId =
      typeof meta?.clientProjectId === 'string'
        ? meta.clientProjectId.trim().toUpperCase()
        : typeof meta?.projectId === 'string'
          ? meta.projectId.trim().toUpperCase()
          : ''
    return metaId === pid || !metaId
  })
}

export async function listClientProjects(limit = 100) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return null

  const { data, error } = await supabase
    .from('client_projects')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('[studio-db] list projects', error)
    throw error
  }

  return (data ?? []) as ClientProjectRow[]
}

export async function lookupClientProject(
  email: string,
  projectTitle: string,
) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return null

  const normalizedEmail = email.trim().toLowerCase()
  const normalizedTitle = projectTitle.trim().toLowerCase()

  if (normalizedTitle) {
    const { data, error } = await supabase
      .from('client_projects')
      .select('*')
      .ilike('email', email.trim())
      .ilike('project_title', projectTitle.trim())
      .maybeSingle()
    if (!error && data) return data as ClientProjectRow
  }

  const { data: rows, error } = await supabase
    .from('client_projects')
    .select('*')
    .ilike('email', email.trim())

  if (error) return null
  const matches = (rows ?? []) as ClientProjectRow[]
  if (matches.length === 1) return matches[0]!
  return (
    matches.find(
      (row) => row.email.trim().toLowerCase() === normalizedEmail &&
        row.project_title.trim().toLowerCase() === normalizedTitle,
    ) ?? null
  )
}

function quoteLineItemsFromRow(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.filter(
    (line) =>
      line &&
      typeof line === 'object' &&
      'label' in line &&
      'price' in line,
  ) as { id: string; label: string; price: number }[]
}

export function rowToClientProject(row: ClientProjectRow) {
  return {
    id: row.id,
    email: row.email,
    projectTitle: row.project_title,
    quoteTotal: Number(row.quote_total),
    name: row.name ?? '',
    phone: row.phone ?? '',
    businessName: row.business_name ?? undefined,
    serviceType: row.service_type ?? undefined,
    setupFee: row.setup_fee != null ? Number(row.setup_fee) : undefined,
    estimatedTimeline: row.estimated_timeline ?? undefined,
    quoteLineItems: quoteLineItemsFromRow(row.quote_line_items),
    depositDue:
      row.deposit_due != null ? Number(row.deposit_due) : undefined,
    amountPaid:
      row.amount_paid != null ? Number(row.amount_paid) : 0,
    signedAgreement: signedAgreementFromRow(row.signed_agreement),
    liveSiteUrl: row.live_site_url?.trim() || undefined,
    pipelineStage: row.pipeline_stage ?? null,
    clientDashboardNa: Boolean(row.client_dashboard_na),
    updatedAt: row.updated_at?.slice(0, 10),
  }
}

function pipelineImpliesAgreementSigned(row: ClientProjectRow) {
  const stored = parsePipelineStage(row.pipeline_stage)
  if (!stored) return false
  const order = [
    'client_intake',
    'signed_agreement',
    'retainer_paid',
    'project_design',
    'frontend_development',
    'backend_development',
    'client_dashboard',
    'project_completed',
  ]
  return order.indexOf(stored) >= order.indexOf('signed_agreement')
}

export function agreementSubmissionKey(email: string, projectTitle: string) {
  return `${email.trim().toLowerCase()}|${projectTitle.trim().toLowerCase()}`
}

/** Keys `email|project_title` with a stored agreement submission. */
export async function listAgreementSubmissionKeys() {
  const supabase = getSupabaseAdmin()
  const keys = new Set<string>()
  if (!supabase) return keys

  const { data, error } = await supabase
    .from('studio_submissions')
    .select('client_email, project_title, kind')
    .in('kind', ['agreement_commercial', 'agreement_community'])
    .order('created_at', { ascending: false })
    .limit(800)

  if (error) {
    console.error('[studio-db] list agreement submissions', error)
    return keys
  }

  for (const row of data ?? []) {
    const email =
      typeof row.client_email === 'string' ? row.client_email.trim() : ''
    const title =
      typeof row.project_title === 'string' ? row.project_title.trim() : ''
    if (email && title) keys.add(agreementSubmissionKey(email, title))
  }

  return keys
}

/** Signed JSON on the row, submission on file, partial legacy payload, or pipeline past agreement. */
export function rowHasSignedAgreement(
  row: ClientProjectRow,
  agreementSubmissionKeys?: Set<string>,
): boolean {
  if (signedAgreementFromRow(row.signed_agreement)) return true
  if (row.signed_agreement != null && typeof row.signed_agreement === 'object') {
    const partial = row.signed_agreement as Record<string, unknown>
    if (partial.signedAt || partial.signedFullName) return true
  }
  if (agreementSubmissionKeys?.size) {
    const key = agreementSubmissionKey(row.email, row.project_title)
    if (agreementSubmissionKeys.has(key)) return true
  }
  return pipelineImpliesAgreementSigned(row)
}

function signedAgreementFromRow(value: unknown): SignedAgreement | undefined {
  if (!value || typeof value !== 'object') return undefined
  const row = value as Partial<SignedAgreement>
  if (!row.signedAt || !row.signedFullName || !row.receiptId) return undefined
  return {
    signedAt: row.signedAt,
    signedFullName: row.signedFullName,
    receiptId: row.receiptId,
    signatureDataUrl: row.signatureDataUrl,
    setupFee: Number(row.setupFee) || 0,
    estimatedTimeline: row.estimatedTimeline || '',
    quoteLineItems: Array.isArray(row.quoteLineItems) ? row.quoteLineItems : [],
    carePlanName: row.carePlanName || '',
    carePlanMonthly: Number(row.carePlanMonthly) || 0,
    carePlanId: row.carePlanId as SignedAgreement['carePlanId'],
  }
}