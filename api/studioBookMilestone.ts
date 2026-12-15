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

export function bookStageFromProjectRow(row: ClientProjectRow): BookMilestoneStage {
  return bookStageFromProjectMilestone(clientMilestoneFromRow(row))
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