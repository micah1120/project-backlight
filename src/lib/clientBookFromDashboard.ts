import {
  bookStageFromPipelineProject,
  maxBookStage,
} from '@/lib/bookMilestone'
import type { BookMilestoneStage, ClientBookEntry } from '@/lib/studioTypes'
import type { StudioDashboardClient } from '@/lib/studioDashboard'

function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

function dashboardClientBookStage(client: StudioDashboardClient): BookMilestoneStage {
  if (client.milestoneStage) return client.milestoneStage
  return bookStageFromPipelineProject({
    quoteTotal: client.quoteTotal,
    amountPaid: client.amountPaid,
    depositDue: client.depositDue,
    signedAgreement: client.signedAgreement,
    hasSignedAgreement: client.hasSignedAgreement,
    pipelineStage: client.pipelineStage,
    financialMilestone: client.milestone,
  })
}

/** Union book API rows with the projects dashboard so every project appears. */
export function mergeClientBookEntries(
  fromProjects: ClientBookEntry[],
  fromBookApi: ClientBookEntry[],
): ClientBookEntry[] {
  const map = new Map(fromProjects.map((entry) => [entry.key, { ...entry }]))

  for (const book of fromBookApi) {
    const existing = map.get(book.key)
    if (existing) {
      const projectIds = [
        ...new Set([...existing.projectIds, ...book.projectIds]),
      ]
      map.set(book.key, {
        ...existing,
        bookId: book.bookId ?? existing.bookId,
        notes: book.notes ?? existing.notes,
        status: book.bookId ? book.status : existing.status,
        name: existing.name || book.name,
        phone: existing.phone || book.phone,
        businessName: existing.businessName ?? book.businessName,
        milestoneStage: maxBookStage(
          existing.milestoneStage,
          book.milestoneStage,
        ),
        primaryProjectId:
          existing.primaryProjectId ?? book.primaryProjectId ?? projectIds[0] ?? null,
        projectIds,
        projectCount: projectIds.length,
        totalQuoted: Math.max(existing.totalQuoted, book.totalQuoted),
        totalPaid: Math.max(existing.totalPaid, book.totalPaid),
        fromProjectsOnly: existing.fromProjectsOnly && book.fromProjectsOnly,
      })
      continue
    }
    if (book.bookId || book.projectCount > 0) {
      map.set(book.key, { ...book })
    }
  }

  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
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
    const stage = dashboardClientBookStage(client)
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