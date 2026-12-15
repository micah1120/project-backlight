import { bookStageFromPipelineProject } from '@/lib/bookMilestone'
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

/** One client book card per studio project (matches Projects list). */
export function clientBookEntriesFromDashboardClients(
  clients: StudioDashboardClient[],
): ClientBookEntry[] {
  return clients
    .map((client) => {
      const email = client.email.trim()
      return {
        key: `project:${client.id}`,
        bookId: null,
        name: client.name || client.businessName || email || 'Client',
        email,
        phone: client.phone,
        projectTitle: client.projectTitle,
        businessName: client.businessName,
        status: 'active' as const,
        milestoneStage: dashboardClientBookStage(client),
        primaryProjectId: client.id,
        projectIds: [client.id],
        projectCount: 1,
        totalQuoted: client.quoteTotal,
        totalPaid: client.amountPaid ?? 0,
        fromProjectsOnly: true,
      }
    })
    .sort((a, b) => {
      const byName = a.projectTitle?.localeCompare(b.projectTitle ?? '') ?? 0
      if (byName !== 0) return byName
      return (a.primaryProjectId ?? '').localeCompare(b.primaryProjectId ?? '')
    })
}

/** Attach CRM notes/book rows by email; keep per-project milestones. */
export function mergeClientBookEntries(
  fromProjects: ClientBookEntry[],
  fromBookApi: ClientBookEntry[],
): ClientBookEntry[] {
  const bookByEmail = new Map<string, ClientBookEntry>()
  for (const book of fromBookApi) {
    if (!book.email) continue
    const key = normalizeEmail(book.email)
    if (!bookByEmail.has(key)) bookByEmail.set(key, book)
  }

  const merged = fromProjects.map((project) => {
    const book = project.email
      ? bookByEmail.get(normalizeEmail(project.email))
      : undefined
    if (!book) return project
    return {
      ...project,
      bookId: book.bookId ?? project.bookId,
      notes: book.notes ?? project.notes,
      status: book.bookId ? book.status : project.status,
    }
  })

  for (const book of fromBookApi) {
    if (book.projectCount > 0) continue
    if (!book.bookId) continue
    const duplicate = merged.some(
      (entry) =>
        book.email &&
        normalizeEmail(entry.email) === normalizeEmail(book.email),
    )
    if (!duplicate) merged.push(book)
  }

  return merged.sort((a, b) => {
    const title = (a.projectTitle ?? a.name).localeCompare(
      b.projectTitle ?? b.name,
    )
    if (title !== 0) return title
    return (a.primaryProjectId ?? '').localeCompare(b.primaryProjectId ?? '')
  })
}