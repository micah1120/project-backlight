import {
  bookMilestoneMeta,
  bookMilestoneOptions,
  type BookMilestoneStage,
} from '@/lib/bookMilestone'
import { cn } from '@/lib/utils'

type BookMilestonePickerProps = {
  value: BookMilestoneStage
  onChange: (stage: BookMilestoneStage) => void
  disabled?: boolean
  className?: string
}

export function BookMilestonePicker({
  value,
  onChange,
  disabled,
  className,
}: BookMilestonePickerProps) {
  const active = bookMilestoneMeta(value)

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-2">
        <span
          className={cn('size-2.5 shrink-0 rounded-full', active.dotClass)}
          aria-hidden
        />
        <span className="text-[10px] font-semibold tracking-[0.14em] text-[#7a7a7a] uppercase">
          {active.label}
        </span>
      </div>
      <div
        className="flex items-center gap-1.5"
        role="radiogroup"
        aria-label="Milestone"
      >
        {bookMilestoneOptions.map((option) => (
          <button
            key={option.stage}
            type="button"
            disabled={disabled}
            title={option.title}
            role="radio"
            aria-checked={value === option.stage}
            onClick={() => onChange(option.stage)}
            className={cn(
              'rounded-full p-1 transition-opacity disabled:opacity-40',
              value === option.stage
                ? 'ring-2 ring-black/20 ring-offset-2'
                : 'opacity-70 hover:opacity-100',
            )}
          >
            <span
              className={cn(
                'block size-3.5 rounded-full',
                option.dotClass,
              )}
            />
            <span className="sr-only">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}