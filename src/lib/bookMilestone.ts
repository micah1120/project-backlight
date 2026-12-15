import {
  displayPipelineStage,
  parsePipelineStage,
} from '@/lib/studioPipeline'

export type BookMilestoneStage = 'pending' | 'in_progress' | 'completed'

export const bookMilestoneOptions: {
  stage: BookMilestoneStage
  label: string
  dotClass: string
  title: string
}[] = [
  {
    stage: 'pending',
    label: 'Awaiting agreement',
    dotClass: 'bg-red-500',
    title: 'Red — agreement not signed yet',
  },
  {
    stage: 'in_progress',
    label: 'In progress',
    dotClass: 'bg-orange-500',
    title: 'Orange — active project',
  },
  {
    stage: 'completed',
    label: 'Completed',
    dotClass: 'bg-emerald-500',
    title: 'Green — completed',
  },
]

export function bookMilestoneMeta(stage: BookMilestoneStage) {
  return (
    bookMilestoneOptions.find((o) => o.stage === stage) ?? bookMilestoneOptions[0]!
  )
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

function pipelineImpliesAgreementSigned(pipelineStage: unknown) {
  const stored = parsePipelineStage(pipelineStage)
  if (!stored) return false
  return (
    [
      'client_intake',
      'signed_agreement',
      'retainer_paid',
      'project_design',
      'frontend_development',
      'backend_development',
      'client_dashboard',
      'project_completed',
    ].indexOf(stored) >= 1
  )
}

function agreementIsComplete(
  signedAgreement: unknown,
  pipelineStage: unknown,
  hasSignedAgreement?: boolean,
) {
  if (hasSignedAgreement) return true
  if (signedAgreement != null && typeof signedAgreement === 'object') {
    const partial = signedAgreement as Record<string, unknown>
    if (partial.signedAt || partial.signedFullName || partial.receiptId) {
      return true
    }
  }
  return pipelineImpliesAgreementSigned(pipelineStage)
}

/** Traffic light: red until agreement signed, orange until pipeline finish, green at finish. */
export function bookStageFromPipelineProject(input: {
  quoteTotal: number
  amountPaid?: number
  depositDue?: number
  signedAgreement?: unknown
  hasSignedAgreement?: boolean
  pipelineStage?: unknown
  financialMilestone: string
}): BookMilestoneStage {
  const pipelineStageStored = parsePipelineStage(input.pipelineStage) ?? null
  const effective = displayPipelineStage({
    quoteTotal: input.quoteTotal,
    amountPaid: input.amountPaid,
    depositDue: input.depositDue,
    signedAgreement: input.signedAgreement,
    pipelineStageStored,
  })
  if (effective === 'project_completed') return 'completed'
  if (
    !agreementIsComplete(
      input.signedAgreement,
      input.pipelineStage,
      input.hasSignedAgreement,
    )
  ) {
    return 'pending'
  }
  if (
    input.financialMilestone === 'quote' ||
    input.financialMilestone === 'awaiting_signature'
  ) {
    return 'pending'
  }
  return 'in_progress'
}