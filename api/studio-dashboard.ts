import type { VercelRequest, VercelResponse } from '@vercel/node'
import Stripe from 'stripe'

import { methodNotAllowed } from './http.js'
import { requireStudioSession } from './studioAuth.js'
import { bookStageFromProjectRow } from './studioBookMilestone.js'
import {
  amountOwed,
  clientMilestoneFromRow,
  milestoneLabel,
} from './studioMilestone.js'
import {
  listAgreementSubmissionKeys,
  listClientProjects,
  rowHasSignedAgreement,
  rowToClientProject,
  type ClientProjectRow,
} from './studioDb.js'
import { isStudioBackendConfigured } from './supabaseAdmin.js'

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) return null
  return new Stripe(key.replace(/^["']|["']$/g, ''))
}

function matchesSearch(row: ClientProjectRow, q: string) {
  const needle = q.toLowerCase()
  const hay = [
    row.id,
    row.email,
    row.name ?? '',
    row.project_title,
    row.business_name ?? '',
    row.phone ?? '',
  ]
    .join(' ')
    .toLowerCase()
  return hay.includes(needle)
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET'])

  const user = await requireStudioSession(req, res)
  if (!user) return

  if (!isStudioBackendConfigured()) {
    return res.status(503).json({ error: 'Studio database not configured' })
  }

  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''

  try {
    let rows = (await listClientProjects(250)) ?? []
    if (q) rows = rows.filter((row) => matchesSearch(row, q))

    const agreementSubmissionKeys = await listAgreementSubmissionKeys()

    const clients = rows.map((row) => {
      const project = rowToClientProject(row)
      const milestone = clientMilestoneFromRow(row, agreementSubmissionKeys)
      const paid = project.amountPaid ?? 0
      const hasSignedAgreement = rowHasSignedAgreement(
        row,
        agreementSubmissionKeys,
      )
      return {
        ...project,
        signedAgreement: hasSignedAgreement ? project.signedAgreement : undefined,
        hasSignedAgreement,
        milestone,
        milestoneLabel: milestoneLabel(milestone),
        milestoneStage: bookStageFromProjectRow(row, agreementSubmissionKeys),
        amountOwed: amountOwed(project.quoteTotal, paid),
      }
    })

    let stripe: {
      availableUsd: number
      pendingUsd: number
      currency: string
    } | null = null

    const stripeClient = getStripe()
    if (stripeClient) {
      try {
        const balance = await stripeClient.balance.retrieve()
        const usdAvailable = balance.available.find((b) => b.currency === 'usd')
        const usdPending = balance.pending.find((b) => b.currency === 'usd')
        stripe = {
          availableUsd: (usdAvailable?.amount ?? 0) / 100,
          pendingUsd: (usdPending?.amount ?? 0) / 100,
          currency: 'usd',
        }
      } catch (stripeError) {
        console.warn('[api] studio-dashboard Stripe balance skipped', stripeError)
      }
    }

    return res.status(200).json({
      clients,
      stripe,
      viewerEmail: user.email,
    })
  } catch (error) {
    console.error('[api] studio-dashboard', error)
    return res.status(500).json({ error: 'Could not load dashboard' })
  }
}