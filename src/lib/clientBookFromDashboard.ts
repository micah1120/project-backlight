import type { BookMilestoneStage, ClientBookEntry } from '@/lib/studioTypes'
import type { StudioDashboardClient } from '@/lib/studioDashboard'

function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

function milestoneToBookStage(milestone: string): BookMilestoneStage {
  if (milestone === 'paid_in_full') return 'completed'
  if (milestone === 'quote' || milestone === 'awaiting_signature') {
    return 'pending'
  }
  return 'in_progress'
}

/** Build client book rows from the projects list when the book API is unavailable. */
export function clientBookEntriesFromDashboardClients(
  clients: StudioDashboardClient[],
): ClientBookEntry[] {
  const map = new Map<
    string,
    Omit<ClientBookEntry, 'key' | 'projectCount'> & {
      milestoneStage: BookMilestoneStage
    }
  >()

  for (const client of clients) {
    const email = client.email.trim()
    const key = email ? `email:${normalizeEmail(email)}` : `project:${client.id}`
    const stage = milestoneToBookStage(client.milestone)
    const existing = map.get(key) ?? {
      bookId: null,
      name: client.name || client.businessName || email || 'Client',
      email,
      phone: client.phone,
      businessName: client.businessName,
      status: 'active' as const,
      milestoneStage: stage,
      primaryProjectId: client.id,
      projectIds: [] as string[],
      totalQuoted: 0,
      totalPaid: 0,
      fromProjectsOnly: true,
    }

    if (stage === 'in_progress' || stage === 'completed') {
      if (
        client.milestone !== 'quote' &&
        client.milestone !== 'awaiting_signature'
      ) {
        existing.primaryProjectId = client.id
      }
    }
    if (
      !existing.primaryProjectId ||
      (client.milestone !== 'awaiting_signature' &&
        client.milestone !== 'quote')
    ) {
      existing.primaryProjectId = client.id
    }

    existing.milestoneStage =
      stage === 'completed' || existing.milestoneStage === 'completed'
        ? 'completed'
        : stage === 'in_progress' || existing.milestoneStage === 'in_progress'
          ? 'in_progress'
          : 'pending'
    existing.projectIds.push(client.id)
    existing.totalQuoted += client.quoteTotal
    existing.totalPaid += client.amountPaid ?? 0
    map.set(key, existing)
  }

  return [...map.entries()]
    .map(([key, entry]) => ({
      key,
      ...entry,
      projectCount: entry.projectIds.length,
      totalQuoted: Math.round(entry.totalQuoted * 100) / 100,
      totalPaid: Math.round(entry.totalPaid * 100) / 100,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}