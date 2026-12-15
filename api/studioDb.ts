import { createClientProjectId } from './clientProjectId.js'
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

  const { error } = await supabase.from('studio_submissions').insert({
    kind: input.kind,
    payload: input.payload,
    client_email: input.clientEmail ?? null,
    project_title: input.projectTitle ?? null,
    quote_total: input.quoteTotal ?? null,
  })

  if (error) {
    console.error('[studio-db] insert submission', error)
    throw error
  }

  return { stored: true as const }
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
    }
  }

  return { stored: true as const, applied: true as const }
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
    depositDue:
      row.deposit_due != null ? Number(row.deposit_due) : undefined,
    amountPaid:
      row.amount_paid != null ? Number(row.amount_paid) : 0,
    signedAgreement: signedAgreementFromRow(row.signed_agreement),
    updatedAt: row.updated_at?.slice(0, 10),
  }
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