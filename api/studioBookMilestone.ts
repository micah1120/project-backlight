import {
  clientMilestoneFromRow,
  type StudioClientMilestone,
} from './studioMilestone.js'
import { displayPipelineStageFromRow } from './studioPipeline.js'
import { rowHasSignedAgreement, type ClientProjectRow } from './studioDb.js'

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

export function bookStageFromProjectRow(
  row: ClientProjectRow,
  agreementSubmissionKeys?: Set<string>,
): BookMilestoneStage {
  const financial = clientMilestoneFromRow(row, agreementSubmissionKeys)
  const effective = displayPipelineStageFromRow(row)
  if (effective === 'project_completed') return 'completed'
  if (!rowHasSignedAgreement(row, agreementSubmissionKeys)) return 'pending'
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