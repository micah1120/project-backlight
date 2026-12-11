import { getSupabaseAdmin } from './supabaseAdmin'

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
  updated_at: string
}

function slugId(email: string, projectTitle: string) {
  const base = `${email}-${projectTitle}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
  return `proj_${base || 'untitled'}`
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

export async function upsertClientProject(input: {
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
}) {
  const supabase = getSupabaseAdmin()
  if (!supabase) return { stored: false as const }

  const id = slugId(input.email, input.projectTitle)
  const { error } = await supabase.from('client_projects').upsert(
    {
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
    },
    { onConflict: 'id' },
  )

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
    updatedAt: row.updated_at?.slice(0, 10),
  }
}