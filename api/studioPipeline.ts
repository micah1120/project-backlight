import { DEPOSIT_PERCENT } from '../src/data/projectPricing.js'

export const PIPELINE_STAGES = [
  'client_intake',
  'signed_agreement',
  'retainer_paid',
  'project_design',
  'frontend_development',
  'backend_development',
  'client_dashboard',
  'project_completed',
] as const

export type PipelineStage = (typeof PIPELINE_STAGES)[number]

export function parsePipelineStage(value: unknown): PipelineStage | null {
  if (typeof value !== 'string') return null
  return (PIPELINE_STAGES as readonly string[]).includes(value)
    ? (value as PipelineStage)
    : null
}

type PipelineRowShape = {
  quote_total: number
  amount_paid?: number | null
  deposit_due?: number | null
  signed_agreement?: unknown
  pipeline_stage?: string | null
}

function autoPipelineStageFromRow(row: PipelineRowShape): PipelineStage {
  const quoteTotal = Number(row.quote_total) || 0
  const paid = row.amount_paid != null ? Number(row.amount_paid) : 0
  const depositDue =
    row.deposit_due != null
      ? Number(row.deposit_due)
      : quoteTotal > 0
        ? Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100
        : 0
  const signed =
    row.signed_agreement != null && typeof row.signed_agreement === 'object'

  if (quoteTotal > 0 && paid >= quoteTotal - 0.01) return 'project_completed'
  if (depositDue > 0 && paid >= depositDue - 0.01) return 'retainer_paid'
  if (signed) return 'signed_agreement'
  return 'client_intake'
}

/** Effective pipeline for traffic-light rules (API — no frontend imports). */
export function displayPipelineStageFromRow(row: PipelineRowShape): PipelineStage {
  const stored = parsePipelineStage(row.pipeline_stage)
  if (stored) return stored
  return autoPipelineStageFromRow(row)
}