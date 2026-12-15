export type BookMilestoneStage = 'pending' | 'in_progress' | 'completed'

export const bookMilestoneOptions: {
  stage: BookMilestoneStage
  label: string
  dotClass: string
  title: string
}[] = [
  {
    stage: 'pending',
    label: 'Not started',
    dotClass: 'bg-red-500',
    title: 'Red — not started / awaiting agreement',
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