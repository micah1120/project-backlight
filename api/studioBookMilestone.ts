import {
  displayPipelineStage,
  parsePipelineStage,
} from '../src/lib/studioPipeline.js'
import {
  clientMilestoneFromRow,
  type StudioClientMilestone,
} from './studioMilestone.js'
import type { ClientProjectRow } from './studioDb.js'

export type BookMilestoneStage = 'pending' | 'in_progress' | 'completed'

export function bookStageFromProjectMilestone(
  milestone: StudioClientMilestone,
): BookMilestoneStage {
  if (milestone === 'paid_in_full') return 'completed'
  if (milestone === 'quote' || milestone === 'awaiting_signature') {
    return 'pending'
  }
  return 'in_progress'
}

function agreementIsComplete(row: ClientProjectRow) {
  return row.signed_agreement != null && typeof row.signed_agreement === 'object'
}

export function bookStageFromProjectRow(row: ClientProjectRow): BookMilestoneStage {
  const financial = clientMilestoneFromRow(row)
  const pipelineStageStored = parsePipelineStage(row.pipeline_stage)
  const effective = displayPipelineStage({
    quoteTotal: Number(row.quote_total) || 0,
    amountPaid: row.amount_paid != null ? Number(row.amount_paid) : 0,
    depositDue:
      row.deposit_due != null ? Number(row.deposit_due) : undefined,
    signedAgreement: row.signed_agreement,
    pipelineStageStored,
  })
  if (effective === 'project_completed') return 'completed'
  if (!agreementIsComplete(row)) return 'pending'
  if (financial === 'quote' || financial === 'awaiting_signature') {
    return 'pending'
  }
  return 'in_progress'
}

const stageRank: Record<BookMilestoneStage, number> = {
  pending: 0,
  in_progress: 1,
  completed: 2,
}

export function maxBookStage(
  a: BookMilestoneStage,
  b: BookMilestoneStage,
): BookMilestoneStage {
  return stageRank[a] >= stageRank[b] ? a : b
}