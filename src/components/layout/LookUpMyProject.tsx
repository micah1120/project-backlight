import { useClientProjectSearch } from '@/components/layout/ClientProjectSearch'
import type { ClientProject } from '@/lib/clientProjectsDb'

const buttonClass =
  'text-xs font-semibold tracking-wide text-[#7a7a7a] uppercase underline underline-offset-4'

type LookUpMyProjectButtonProps = {
  onFound: (project: ClientProject) => void
  className?: string
}

export function LookUpMyProjectButton({
  onFound,
  className,
}: LookUpMyProjectButtonProps) {
  const { openClientProjectSearch } = useClientProjectSearch()

  return (
    <button
      type="button"
      onClick={() =>
        openClientProjectSearch({
          onSelect: onFound,
        })
      }
      className={className ?? buttonClass}
    >
      Look up my project
    </button>
  )
}
