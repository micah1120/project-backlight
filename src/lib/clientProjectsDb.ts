import type { InstagramLeadService } from '@/data/instagramLeadOffer'
import type { ServiceType } from '@/data/serviceKinds'
import { normalizeClientProjectId } from '@/lib/clientProjectId'
import type { SignedAgreement } from '@/lib/signedAgreement'

/**
 * Client Projects table shape (Supabase `client_projects`).
 * Public lookup is by project ID only, so one client cannot browse another.
 */
export type ClientProject = {
  id: string
  email: string
  projectTitle: string
  quoteTotal: number
  /** Dollars already received toward `quoteTotal`. */
  amountPaid?: number
  name: string
  phone: string
  businessName?: string
  serviceType?: ServiceType | InstagramLeadService
  depositDue?: number
  /** Present once this client has signed the commercial agreement. */
  signedAgreement?: SignedAgreement
  updatedAt?: string
}

const seed: ClientProject[] = [
  {
    id: 'PB-4K2M9Q7R',
    email: 'hello@projectbacklight.com',
    projectTitle: 'Studio refresh',
    quoteTotal: 4999,
    amountPaid: 0,
    name: 'Demo Client',
    phone: '(707) 790-6968',
    businessName: 'Project Backlight',
    serviceType: 'Business Professional',
    updatedAt: '2026-11-01',
  },
  {
    id: 'PB-7Q9RH3NP',
    email: 'owner@acmebuilders.com',
    projectTitle: 'Acme Builders site',
    quoteTotal: 3499,
    amountPaid: 1749,
    name: 'Jordan Lee',
    phone: '(707) 555-0142',
    businessName: 'Acme Builders',
    serviceType: 'Skill & Trade',
    updatedAt: '2026-10-18',
  },
  {
    id: 'PB-3H8PK6WT',
    email: 'hi@marinabooks.com',
    projectTitle: 'Marina Books storefront',
    quoteTotal: 7200,
    amountPaid: 5000,
    name: 'Sam Rivera',
    phone: '(707) 555-0198',
    businessName: 'Marina Books',
    serviceType: 'Shops',
    updatedAt: '2026-09-22',
  },
  {
    id: 'PB-6N4HK8QW',
    email: 'hello@cedarlake.co',
    projectTitle: 'Cedar Lake site',
    quoteTotal: 2800,
    amountPaid: 2800,
    name: 'Riley Chen',
    phone: '(707) 555-0117',
    businessName: 'Cedar Lake',
    serviceType: 'Business Professional',
    signedAgreement: {
      signedAt: '2026-08-04T17:30:00.000Z',
      signedFullName: 'Riley Chen',
      receiptId: 'AGR-20260804-CLKE',
      setupFee: 499,
      estimatedTimeline: '2–4 weeks',
      quoteLineItems: [
        {
          id: 'website',
          label: 'Business Professional website',
          price: 2301,
        },
      ],
      carePlanName: 'Client-owned handoff',
      carePlanMonthly: 0,
    },
    updatedAt: '2026-08-04',
  },
]

const REMEMBERED_KEY = 'projectbacklight-client-projects'

function loadRemembered(): ClientProject[] {
  if (typeof sessionStorage === 'undefined') return []
  const raw = sessionStorage.getItem(REMEMBERED_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as ClientProject[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/** Keep a project this browser just created so ID lookup works before the API is live. */
export function rememberClientProject(project: ClientProject) {
  const next = [
    project,
    ...loadRemembered().filter((row) => row.id !== project.id),
  ].slice(0, 20)
  sessionStorage.setItem(REMEMBERED_KEY, JSON.stringify(next))
}

function localProjectById(id: string) {
  const normalized = normalizeClientProjectId(id)
  if (!normalized) return null
  return (
    [...loadRemembered(), ...seed].find(
      (row) => normalizeClientProjectId(row.id) === normalized,
    ) ?? null
  )
}

/** Keep a signature or a newer payment from this browser when the API row is behind. */
function withRememberedAccount(project: ClientProject): ClientProject {
  const remembered = localProjectById(project.id)
  if (!remembered) return project
  const amountPaid = Math.max(project.amountPaid ?? 0, remembered.amountPaid ?? 0)
  const signedAgreement = project.signedAgreement ?? remembered.signedAgreement
  if (
    amountPaid === (project.amountPaid ?? 0) &&
    signedAgreement === project.signedAgreement
  ) {
    return project
  }
  return { ...project, amountPaid, signedAgreement }
}

/** Add a payment onto the project saved in this browser. */
export function rememberProjectPayment(projectId: string, amount: number) {
  const existing = localProjectById(projectId)
  if (!existing || !Number.isFinite(amount) || amount <= 0) return
  const amountPaid =
    Math.round(((existing.amountPaid ?? 0) + amount) * 100) / 100
  rememberClientProject({ ...existing, amountPaid })
}

async function simulateDbLatency() {
  await new Promise((resolve) => setTimeout(resolve, 180))
}

/** Public callers must use findClientProjectById. This does not return the catalog. */
export async function listClientProjects(): Promise<ClientProject[]> {
  return []
}

/**
 * Exact project-ID lookup. Returns that client's record, or nothing.
 * Never returns a directory of other clients.
 */
export async function findClientProjectById(
  id: string,
): Promise<ClientProject | null> {
  const normalized = normalizeClientProjectId(id)
  if (!/^PB-[A-Z2-9]{8}$/.test(normalized)) return null

  await simulateDbLatency()

  try {
    const response = await fetch('/api/lookup-client-project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: normalized }),
    })
    if (response.ok) {
      const body = (await response.json()) as { project?: ClientProject | null }
      if (body.project?.id) return withRememberedAccount(body.project)
    }
  } catch {
    /* local records cover demo data and this session */
  }

  const local = localProjectById(normalized)
  return local ? withRememberedAccount(local) : null
}

/** @deprecated Use findClientProjectById. Kept so older imports cannot list the catalog. */
export async function searchClientProjects(
  query: string,
): Promise<ClientProject[]> {
  const match = await findClientProjectById(query)
  return match ? [match] : []
}

export async function getClientProjectById(
  id: string,
): Promise<ClientProject | null> {
  return findClientProjectById(id)
}

export function lookupClientProject(
  email: string,
  projectTitle = '',
): ClientProject | null {
  const needleEmail = email.trim().toLowerCase()
  const needleTitle = projectTitle.trim().toLowerCase()
  if (!needleEmail) return null

  if (needleTitle) {
    const exact = seed.find(
      (row) =>
        row.email.toLowerCase() === needleEmail &&
        row.projectTitle.toLowerCase() === needleTitle,
    )
    if (exact) return exact
  }

  const byEmail = seed.filter((row) => row.email.toLowerCase() === needleEmail)
  if (byEmail.length === 1) return byEmail[0]!
  return null
}

/** @deprecated Use ClientProject */
export type StoredClientProject = ClientProject

export const storedClientProjects = seed

export type StoredClientQuote = Pick<
  ClientProject,
  'email' | 'projectTitle' | 'quoteTotal'
>

export function lookupClientQuote(
  email: string,
  projectTitle: string,
): StoredClientQuote | null {
  const match = lookupClientProject(email, projectTitle)
  if (!match) return null
  return {
    email: match.email,
    projectTitle: match.projectTitle,
    quoteTotal: match.quoteTotal,
  }
}