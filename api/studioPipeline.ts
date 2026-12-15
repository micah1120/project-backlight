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