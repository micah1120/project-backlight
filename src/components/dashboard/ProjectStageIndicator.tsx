import { bookMilestoneMeta, type BookMilestoneStage } from '@/lib/bookMilestone'
import { cn } from '@/lib/utils'

type ProjectStageIndicatorProps = {
  stage: BookMilestoneStage
  className?: string
}

export function ProjectStageIndicator({
  stage,
  className,
}: ProjectStageIndicatorProps) {
  const meta = bookMilestoneMeta(stage)

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span
        className={cn('size-2.5 shrink-0 rounded-full', meta.dotClass)}
        aria-hidden
      />
      <span className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
        {meta.label}
      </span>
    </div>
  )
}