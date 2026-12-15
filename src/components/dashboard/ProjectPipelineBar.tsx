import {
  pipelineProgressPercent,
  pipelineStageIndex,
  pipelineStageLabel,
  visiblePipelineStages,
  type PipelineStage,
} from '@/lib/studioPipeline'
import { cn } from '@/lib/utils'

type ProjectPipelineBarProps = {
  stage: PipelineStage
  clientDashboardNa: boolean
  saving?: boolean
  onStageChange: (stage: PipelineStage) => void
  onClientDashboardNaChange: (na: boolean) => void
}

export function ProjectPipelineBar({
  stage,
  clientDashboardNa,
  saving,
  onStageChange,
  onClientDashboardNaChange,
}: ProjectPipelineBarProps) {
  const steps = visiblePipelineStages(clientDashboardNa)
  const currentIndex = pipelineStageIndex(stage)
  const fill = pipelineProgressPercent(stage, clientDashboardNa)

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#7a7a7a] uppercase">
          Project pipeline
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#666]">
          <input
            type="checkbox"
            className="size-3.5 rounded border border-[#ccc]"
            checked={clientDashboardNa}
            disabled={saving}
            onChange={(e) => onClientDashboardNaChange(e.target.checked)}
          />
          Client dashboard N/A
        </label>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e8e8e8] bg-white px-4 py-5 shadow-[0_8px_28px_rgba(0,0,0,0.05)] sm:px-6">
        <div className="relative min-w-[40rem] pb-2">
          <div
            className="absolute top-[11px] right-0 left-0 h-0.5 bg-[#e8e8e8]"
            aria-hidden
          />
          <div
            className="absolute top-[11px] left-0 h-0.5 bg-black transition-[width] duration-300"
            style={{ width: `${fill}%` }}
            aria-hidden
          />
          <ol className="relative flex justify-between gap-1">
            {steps.map((step) => {
              const stepIndex = pipelineStageIndex(step)
              const isComplete = stepIndex < currentIndex
              const isCurrent = step === stage

              return (
                <li key={step} className="flex max-w-[5.5rem] flex-1">
                  <button
                    type="button"
                    title={`Set milestone: ${pipelineStageLabel(step)}`}
                    onClick={() => onStageChange(step)}
                    className={cn(
                      'group flex w-full cursor-pointer flex-col items-center rounded-lg px-0.5 pt-1 pb-2 text-center',
                      'hover:bg-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black',
                    )}
                  >
                    <span
                      className={cn(
                        'relative z-10 size-[22px] shrink-0 rounded-full border-2 transition-colors',
                        isCurrent
                          ? 'border-black bg-black ring-4 ring-black/10'
                          : isComplete
                            ? 'border-black bg-black group-hover:border-black'
                            : 'border-[#bbb] bg-white group-hover:border-black',
                      )}
                      aria-hidden
                    />
                    <span
                      className={cn(
                        'mt-2 text-[9px] leading-tight font-semibold tracking-wide uppercase sm:text-[10px]',
                        isCurrent
                          ? 'text-black'
                          : 'text-[#666] group-hover:text-black',
                      )}
                    >
                      {pipelineStageLabel(step)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <p className="mt-3 text-center text-xs text-[#888]">
          Click a step to mark where this project is. Intake, agreement, and
          retainer can also advance from site activity and payments until you
          set a step manually.
        </p>
      </div>
    </section>
  )
}