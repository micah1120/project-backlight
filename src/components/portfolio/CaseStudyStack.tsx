import { caseStudyStackLayers } from '@/data/studio'
import { cn } from '@/lib/utils'

const layerEntries = Object.entries(caseStudyStackLayers) as [
  keyof typeof caseStudyStackLayers,
  readonly string[],
][]

type CaseStudyStackProps = {
  align?: 'center' | 'start'
  pillClassName?: string
  className?: string
}

export function CaseStudyStack({
  align = 'center',
  pillClassName,
  className,
}: CaseStudyStackProps) {
  const centered = align === 'center'

  return (
    <div
      className={cn(
        'flex flex-col gap-6 sm:flex-row sm:gap-10',
        centered ? 'items-center sm:justify-center' : 'items-start',
        className,
      )}
    >
      {layerEntries.map(([label, items]) => (
        <div key={label} className={cn(centered ? 'text-center' : 'text-left')}>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-[#999] uppercase">
            {label}
          </p>
          <ul
            className={cn(
              'mt-2 flex flex-wrap gap-2',
              centered && 'justify-center',
            )}
          >
            {items.map((item) => (
              <li
                key={item}
                className={cn(
                  'rounded-full border border-[#e4e4e4] px-3 py-1 text-[11px] font-medium tracking-[0.14em] text-[#333] uppercase',
                  pillClassName,
                )}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}