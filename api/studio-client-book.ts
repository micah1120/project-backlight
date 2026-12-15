import type { VercelRequest, VercelResponse } from '@vercel/node'

import { methodNotAllowed } from './http.js'
import { requireStudioSession } from './studioAuth.js'
import {
  bookStageFromProjectRow,
  maxBookStage,
  type BookMilestoneStage,
} from './studioBookMilestone.js'
import {
  deleteClientBookRow,
  insertClientBookRow,
  listClientBookRows,
  listClientProjects,
  rowToClientProject,
  syncClientBookFromProject,
  updateClientBookRow,
  type ClientBookRow,
  type ClientProjectRow,
} from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

type BookStatus = 'lead' | 'active' | 'past' | 'partner'

function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

function mergeBookEntries(
  projectRows: ClientProjectRow[],
  manualRows: ClientBookRow[],
) {
  const projects = projectRows.map((row) => rowToClientProject(row))
  const map = new Map<
    string,
    {
      bookId: string | null
      name: string
      email: string
      phone: string
      businessName?: string
      notes?: string
      status: BookStatus
      milestoneStage: BookMilestoneStage
      projectIds: string[]
      totalQuoted: number
      totalPaid: number
      fromProjectsOnly: boolean
    }
  >()

  for (let i = 0; i < projects.length; i += 1) {
    const project = projects[i]!
    const row = projectRows[i]!
    const email = project.email.trim()
    const key = email ? `email:${normalizeEmail(email)}` : `project:${project.id}`
    const projectStage = bookStageFromProjectRow(row)
    const current = map.get(key) ?? {
      bookId: null,
      name: project.name || project.businessName || email || 'Client',
      email,
      phone: project.phone,
      businessName: project.businessName,
      status: 'active' as BookStatus,
      milestoneStage: projectStage,
      projectIds: [],
      totalQuoted: 0,
      totalPaid: 0,
      fromProjectsOnly: true,
    }
    current.milestoneStage = maxBookStage(current.milestoneStage, projectStage)
    current.projectIds.push(project.id)
    current.totalQuoted += project.quoteTotal
    current.totalPaid += project.amountPaid ?? 0
    if (!current.name && project.name) current.name = project.name
    if (!current.phone && project.phone) current.phone = project.phone
    if (!current.businessName && project.businessName) {
      current.businessName = project.businessName
    }
    map.set(key, current)
  }

  for (const row of manualRows) {
    const email = row.email?.trim() ?? ''
    const key = email
      ? `email:${normalizeEmail(email)}`
      : `book:${row.id}`
    const current = map.get(key) ?? {
      bookId: row.id,
      name: row.name,
      email,
      phone: row.phone ?? '',
      businessName: row.business_name ?? undefined,
      notes: row.notes ?? undefined,
      status: (row.status as BookStatus) || 'active',
      milestoneStage:
        (row.milestone_stage as BookMilestoneStage) || 'pending',
      projectIds: [],
      totalQuoted: 0,
      totalPaid: 0,
      fromProjectsOnly: false,
    }
    current.bookId = row.id
    current.name = row.name || current.name
    current.phone = row.phone ?? current.phone
    current.businessName = row.business_name ?? current.businessName
    current.notes = row.notes ?? current.notes
    current.status = (row.status as BookStatus) || current.status
  if (row.milestone_stage) {
    current.milestoneStage = row.milestone_stage as BookMilestoneStage
  }
    current.fromProjectsOnly = current.projectIds.length === 0
    map.set(key, current)
  }

  return [...map.entries()]
    .map(([key, entry]) => ({
      key,
      bookId: entry.bookId,
      name: entry.name,
      email: entry.email,
      phone: entry.phone,
      businessName: entry.businessName,
      notes: entry.notes,
      status: entry.status,
      milestoneStage: entry.milestoneStage,
      projectIds: entry.projectIds,
      projectCount: entry.projectIds.length,
      totalQuoted: Math.round(entry.totalQuoted * 100) / 100,
      totalPaid: Math.round(entry.totalPaid * 100) / 100,
      fromProjectsOnly: entry.fromProjectsOnly,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireStudioSession(req, res)
  if (!user) return

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio database not configured' })
  }

  if (req.method === 'GET') {
    try {
      const projectRows = (await listClientProjects(500)) ?? []
      for (const row of projectRows) {
        try {
          await syncClientBookFromProject(row)
        } catch {
          /* client_book optional until migration 005/006 */
        }
      }
      const manualRows = (await listClientBookRows()) ?? []
      return res.status(200).json({
        entries: mergeBookEntries(projectRows, manualRows),
      })
    } catch (error) {
      console.error('[api] studio-client-book GET', error)
      return res.status(500).json({ error: 'Could not load client book' })
    }
  }

  if (req.method === 'POST') {
    const body = req.body as Record<string, unknown>
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name) return res.status(400).json({ error: 'Name is required' })

    try {
      const saved = await insertClientBookRow({
        name,
        email: typeof body.email === 'string' ? body.email : undefined,
        phone: typeof body.phone === 'string' ? body.phone : undefined,
        businessName:
          typeof body.businessName === 'string' ? body.businessName : undefined,
        notes: typeof body.notes === 'string' ? body.notes : undefined,
        status: typeof body.status === 'string' ? body.status : undefined,
        milestoneStage:
          body.milestoneStage === 'pending' ||
          body.milestoneStage === 'in_progress' ||
          body.milestoneStage === 'completed'
            ? body.milestoneStage
            : undefined,
      })
      return res.status(200).json({ id: saved.id })
    } catch (error) {
      console.error('[api] studio-client-book POST', error)
      return res.status(500).json({ error: 'Could not add contact' })
    }
  }

  if (req.method === 'PATCH') {
    const rawId = req.query.id
    const id = typeof rawId === 'string' ? rawId.trim() : ''
    if (!id) return res.status(400).json({ error: 'Contact id required' })

    const body = req.body as Record<string, unknown>
    try {
      await updateClientBookRow(id, {
        name: typeof body.name === 'string' ? body.name : undefined,
        email: typeof body.email === 'string' ? body.email : undefined,
        phone: typeof body.phone === 'string' ? body.phone : undefined,
        businessName:
          typeof body.businessName === 'string' ? body.businessName : undefined,
        notes: typeof body.notes === 'string' ? body.notes : undefined,
        status: typeof body.status === 'string' ? body.status : undefined,
        milestoneStage:
          body.milestoneStage === 'pending' ||
          body.milestoneStage === 'in_progress' ||
          body.milestoneStage === 'completed'
            ? body.milestoneStage
            : undefined,
      })
      return res.status(200).json({ ok: true })
    } catch (error) {
      console.error('[api] studio-client-book PATCH', error)
      return res.status(500).json({ error: 'Could not update contact' })
    }
  }

  if (req.method === 'DELETE') {
    const rawId = req.query.id
    const id = typeof rawId === 'string' ? rawId.trim() : ''
    if (!id) return res.status(400).json({ error: 'Contact id required' })

    try {
      await deleteClientBookRow(id)
      return res.status(200).json({ ok: true })
    } catch (error) {
      console.error('[api] studio-client-book DELETE', error)
      return res.status(500).json({ error: 'Could not delete contact' })
    }
  }

  return methodNotAllowed(res, ['GET', 'POST', 'PATCH', 'DELETE'])
}