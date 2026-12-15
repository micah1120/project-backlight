import type { VercelRequest, VercelResponse } from '@vercel/node'

import { methodNotAllowed } from './http.js'
import { requireStudioSession } from './studioAuth.js'
import { clientMilestoneFromRow, milestoneLabel } from './studioMilestone.js'
import {
  listAgreementSubmissionKeys,
  listClientProjects,
  rowHasSignedAgreement,
  rowToClientProject,
} from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET'])

  const user = await requireStudioSession(req, res)
  if (!user) return

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio database not configured' })
  }

  try {
    const rows = (await listClientProjects(300)) ?? []
    const agreementKeys = await listAgreementSubmissionKeys()

    const leads = rows
      .filter((row) => !rowHasSignedAgreement(row, agreementKeys))
      .map((row) => {
        const project = rowToClientProject(row)
        const milestone = clientMilestoneFromRow(row, agreementKeys)
        return {
          id: project.id,
          name: project.name,
          email: project.email,
          phone: project.phone,
          businessName: project.businessName,
          serviceType: project.serviceType,
          projectTitle: project.projectTitle,
          quoteTotal: project.quoteTotal,
          depositDue: project.depositDue,
          amountPaid: project.amountPaid ?? 0,
          milestone,
          milestoneLabel: milestoneLabel(milestone),
          updatedAt: project.updatedAt,
          createdAt: row.updated_at?.slice(0, 10),
        }
      })
      .sort((a, b) => {
        const ta = a.updatedAt ?? a.createdAt ?? ''
        const tb = b.updatedAt ?? b.createdAt ?? ''
        return tb.localeCompare(ta)
      })

    return res.status(200).json({ leads })
  } catch (error) {
    console.error('[api] studio-leads', error)
    return res.status(500).json({ error: 'Could not load leads' })
  }
}