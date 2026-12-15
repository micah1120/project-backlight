import { DEPOSIT_PERCENT } from '@/data/projectPricing'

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

const labels: Record<PipelineStage, string> = {
  client_intake: 'Intake',
  signed_agreement: 'Agreement',
  retainer_paid: 'Retainer',
  project_design: 'Design',
  frontend_development: 'Frontend dev',
  backend_development: 'Back-end dev',
  client_dashboard: 'Client dashboard',
  project_completed: 'Project finish',
}

export function pipelineStageLabel(stage: PipelineStage) {
  return labels[stage]
}

export function parsePipelineStage(value: unknown): PipelineStage | null {
  if (typeof value !== 'string') return null
  return (PIPELINE_STAGES as readonly string[]).includes(value)
    ? (value as PipelineStage)
    : null
}

export function pipelineStageIndex(stage: PipelineStage) {
  return PIPELINE_STAGES.indexOf(stage)
}

export type PipelineProjectShape = {
  quoteTotal: number
  amountPaid?: number
  depositDue?: number
  signedAgreement?: unknown
  pipelineStageStored?: PipelineStage | null
  clientDashboardNa?: boolean
}

export function autoPipelineStage(project: PipelineProjectShape): PipelineStage {
  const quoteTotal = project.quoteTotal
  const paid = project.amountPaid ?? 0
  const depositDue =
    project.depositDue ??
    (quoteTotal > 0
      ? Math.round(quoteTotal * DEPOSIT_PERCENT * 100) / 100
      : 0)
  const signed =
    project.signedAgreement != null &&
    typeof project.signedAgreement === 'object'

  if (quoteTotal > 0 && paid >= quoteTotal - 0.01) return 'project_completed'
  if (depositDue > 0 && paid >= depositDue - 0.01) return 'retainer_paid'
  if (signed) return 'signed_agreement'
  return 'client_intake'
}

export function maxPipelineStage(
  a: PipelineStage,
  b: PipelineStage,
): PipelineStage {
  return pipelineStageIndex(a) >= pipelineStageIndex(b) ? a : b
}

/** Bar highlight: manual milestone when set, otherwise intake / agreement / retainer from data. */
export function displayPipelineStage(project: PipelineProjectShape): PipelineStage {
  const stored = project.pipelineStageStored
  if (stored) return stored
  return autoPipelineStage(project)
}

/** @deprecated Prefer displayPipelineStage for the milestone bar. */
export function effectivePipelineStage(project: PipelineProjectShape): PipelineStage {
  return displayPipelineStage(project)
}

/** Steps shown on the bar (hide client dashboard when marked N/A). */
export function visiblePipelineStages(clientDashboardNa: boolean) {
  if (!clientDashboardNa) return [...PIPELINE_STAGES]
  return PIPELINE_STAGES.filter((s) => s !== 'client_dashboard')
}

export function pipelineProgressPercent(
  current: PipelineStage,
  clientDashboardNa: boolean,
) {
  const visible = visiblePipelineStages(clientDashboardNa)
  const index = visible.indexOf(current)
  if (index < 0) {
    const currentIndex = pipelineStageIndex(current)
    const mapped = visible.findIndex(
      (s) => pipelineStageIndex(s) >= currentIndex,
    )
    if (mapped < 0) return 100
    if (visible.length <= 1) return 0
    return (mapped / (visible.length - 1)) * 100
  }
  if (visible.length <= 1) return 0
  return (index / (visible.length - 1)) * 100
}