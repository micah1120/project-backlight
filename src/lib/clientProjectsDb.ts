import type { ServiceType } from '@/data/serviceKinds'

/**
 * Client Projects table shape (Supabase `client_projects` later).
 * Swap `searchClientProjects` / `listClientProjects` for real queries when wired.
 */
export type ClientProject = {
  id: string
  email: string
  projectTitle: string
  quoteTotal: number
  name: string
  phone: string
  businessName?: string
  serviceType?: ServiceType
  depositDue?: number
  updatedAt?: string
}

const seed: ClientProject[] = [
  {
    id: 'proj_demo_studio_refresh',
    email: 'hello@projectbacklight.com',
    projectTitle: 'Studio refresh',
    quoteTotal: 4999,
    name: 'Demo Client',
    phone: '(707) 790-6968',
    businessName: 'Project Backlight',
    serviceType: 'Business Professional',
    updatedAt: '2026-11-01',
  },
  {
    id: 'proj_acme_landing',
    email: 'owner@acmebuilders.com',
    projectTitle: 'Acme Builders site',
    quoteTotal: 3499,
    name: 'Jordan Lee',
    phone: '(707) 555-0142',
    businessName: 'Acme Builders',
    serviceType: 'Skill & Trade',
    updatedAt: '2026-10-18',
  },
  {
    id: 'proj_marina_shop',
    email: 'hi@marinabooks.com',
    projectTitle: 'Marina Books storefront',
    quoteTotal: 7200,
    name: 'Sam Rivera',
    phone: '(707) 555-0198',
    businessName: 'Marina Books',
    serviceType: 'Shops',
    updatedAt: '2026-09-22',
  },
]

function normalizeSearch(text: string) {
  return text.trim().toLowerCase()
}

function projectHaystack(project: ClientProject) {
  return [
    project.name,
    project.email,
    project.phone,
    project.businessName ?? '',
    project.projectTitle,
    project.serviceType ?? '',
    String(project.quoteTotal),
  ]
    .join(' ')
    .toLowerCase()
}

async function simulateDbLatency() {
  await new Promise((resolve) => setTimeout(resolve, 180))
}

/** Future: `supabase.from('client_projects').select('*')` */
export async function listClientProjects(): Promise<ClientProject[]> {
  await simulateDbLatency()
  return [...seed]
}

/** Future: Supabase ilike / full-text on client_projects */
export async function searchClientProjects(
  query: string,
): Promise<ClientProject[]> {
  await simulateDbLatency()
  const needle = normalizeSearch(query)
  if (!needle) return [...seed]

  return seed.filter((row) => projectHaystack(row).includes(needle))
}

export async function getClientProjectById(
  id: string,
): Promise<ClientProject | null> {
  await simulateDbLatency()
  return seed.find((row) => row.id === id) ?? null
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