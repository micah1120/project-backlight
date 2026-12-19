import type { VercelRequest, VercelResponse } from '@vercel/node'

import { methodNotAllowed } from './http.js'
import { requireStudioSession } from './studioAuth.js'
import {
  amountOwed,
  clientMilestoneFromRow,
  milestoneLabel,
} from './studioMilestone.js'
import { parsePipelineStage } from './studioPipeline.js'
import {
  deleteClientProject,
  getClientProjectById,
  listPaymentsForClient,
  listSubmissionsForClient,
  rowToClientProject,
  updateClientProject,
  upsertClientProject,
} from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

function projectIdFromQuery(req: VercelRequest) {
  const raw = req.query.id
  return typeof raw === 'string' ? raw.trim() : ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await requireStudioSession(req, res)
  if (!user) return

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio database not configured' })
  }

  const id = projectIdFromQuery(req)

  if (req.method === 'POST') {
    const body =
      req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {}
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const projectTitle =
      typeof body.projectTitle === 'string' ? body.projectTitle.trim() : ''
    if (!email || !projectTitle) {
      return res.status(400).json({ error: 'Email and project title are required' })
    }
    const quoteTotal =
      typeof body.quoteTotal === 'number' && Number.isFinite(body.quoteTotal)
        ? body.quoteTotal
        : 0

    try {
      const saved = await upsertClientProject({
        email,
        projectTitle,
        quoteTotal,
        name: typeof body.name === 'string' ? body.name.trim() : undefined,
        phone: typeof body.phone === 'string' ? body.phone.trim() : undefined,
        businessName:
          typeof body.businessName === 'string'
            ? body.businessName.trim()
            : undefined,
        serviceType:
          typeof body.serviceType === 'string'
            ? body.serviceType.trim()
            : undefined,
      })
      if (!saved.stored || !saved.id) {
        return res.status(503).json({ error: 'Studio database not configured' })
      }
      return res.status(200).json({ projectId: saved.id })
    } catch (error) {
      console.error('[api] studio-client POST', error)
      return res.status(500).json({ error: 'Could not create project' })
    }
  }

  if (req.method === 'GET') {
    if (!id) return res.status(400).json({ error: 'Project id required' })

    try {
      const row = await getClientProjectById(id)
      if (!row) return res.status(404).json({ error: 'Project not found' })

      const project = rowToClientProject(row)
      const milestone = clientMilestoneFromRow(row)
      const paid = project.amountPaid ?? 0
      const submissions = await listSubmissionsForClient(
        row.email,
        row.project_title,
      )
      const payments = await listPaymentsForClient(row.id, row.email)

      return res.status(200).json({
        project: {
          ...project,
          amountPaid: paid,
          amountOwed: amountOwed(project.quoteTotal, paid),
          milestone,
          milestoneLabel: milestoneLabel(milestone),
          submissions: submissions.map((sub) => ({
            id: sub.id,
            kind: sub.kind,
            createdAt: sub.created_at,
            quoteTotal:
              sub.quote_total != null ? Number(sub.quote_total) : undefined,
            payload:
              sub.payload && typeof sub.payload === 'object'
                ? (sub.payload as Record<string, unknown>)
                : {},
          })),
          payments: payments.map((pay) => ({
            id: pay.id,
            createdAt: pay.created_at,
            amountCents: pay.amount_cents,
            currency: pay.currency,
            receiptId: pay.receipt_id,
            stripeSessionId: pay.stripe_session_id,
          })),
        },
      })
    } catch (error) {
      console.error('[api] studio-client GET', error)
      return res.status(500).json({ error: 'Could not load client' })
    }
  }

  if (req.method === 'PATCH') {
    if (!id) return res.status(400).json({ error: 'Project id required' })

    const body = req.body as Record<string, unknown>
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid body' })
    }

    try {
      const existing = await getClientProjectById(id)
      if (!existing) return res.status(404).json({ error: 'Project not found' })

      await updateClientProject(id, {
        email: typeof body.email === 'string' ? body.email : undefined,
        projectTitle:
          typeof body.projectTitle === 'string' ? body.projectTitle : undefined,
        quoteTotal:
          typeof body.quoteTotal === 'number' ? body.quoteTotal : undefined,
        name: typeof body.name === 'string' ? body.name : undefined,
        phone: typeof body.phone === 'string' ? body.phone : undefined,
        businessName:
          typeof body.businessName === 'string' ? body.businessName : undefined,
        serviceType:
          typeof body.serviceType === 'string' ? body.serviceType : undefined,
        setupFee: typeof body.setupFee === 'number' ? body.setupFee : undefined,
        depositDue:
          typeof body.depositDue === 'number' ? body.depositDue : undefined,
        estimatedTimeline:
          typeof body.estimatedTimeline === 'string'
            ? body.estimatedTimeline
            : undefined,
        quoteLineItems: Array.isArray(body.quoteLineItems)
          ? body.quoteLineItems
          : undefined,
        amountPaid:
          typeof body.amountPaid === 'number' ? body.amountPaid : undefined,
        liveSiteUrl:
          typeof body.liveSiteUrl === 'string'
            ? body.liveSiteUrl
            : body.liveSiteUrl === null
              ? null
              : undefined,
        pipelineStage:
          body.pipelineStage === null
            ? null
            : parsePipelineStage(body.pipelineStage) ?? undefined,
        clientDashboardNa:
          typeof body.clientDashboardNa === 'boolean'
            ? body.clientDashboardNa
            : undefined,
      })

      const row = await getClientProjectById(id)
      if (!row) return res.status(404).json({ error: 'Project not found' })
      const project = rowToClientProject(row)
      const milestone = clientMilestoneFromRow(row)
      const paid = project.amountPaid ?? 0
      const submissions = await listSubmissionsForClient(
        row.email,
        row.project_title,
      )
      const payments = await listPaymentsForClient(row.id, row.email)

      return res.status(200).json({
        project: {
          ...project,
          amountPaid: paid,
          amountOwed: amountOwed(project.quoteTotal, paid),
          milestone,
          milestoneLabel: milestoneLabel(milestone),
          submissions: submissions.map((sub) => ({
            id: sub.id,
            kind: sub.kind,
            createdAt: sub.created_at,
            quoteTotal:
              sub.quote_total != null ? Number(sub.quote_total) : undefined,
            payload:
              sub.payload && typeof sub.payload === 'object'
                ? (sub.payload as Record<string, unknown>)
                : {},
          })),
          payments: payments.map((pay) => ({
            id: pay.id,
            createdAt: pay.created_at,
            amountCents: pay.amount_cents,
            currency: pay.currency,
            receiptId: pay.receipt_id,
            stripeSessionId: pay.stripe_session_id,
          })),
        },
      })
    } catch (error) {
      console.error('[api] studio-client PATCH', error)
      return res.status(500).json({ error: 'Could not update client' })
    }
  }

  if (req.method === 'DELETE') {
    if (!id) return res.status(400).json({ error: 'Project id required' })

    try {
      const existing = await getClientProjectById(id)
      if (!existing) return res.status(404).json({ error: 'Project not found' })
      await deleteClientProject(id)
      return res.status(200).json({ ok: true })
    } catch (error) {
      console.error('[api] studio-client DELETE', error)
      return res.status(500).json({ error: 'Could not delete client' })
    }
  }

  return methodNotAllowed(res, ['GET', 'POST', 'PATCH', 'DELETE'])
}