import { useClientProjectSearch } from '@/components/layout/ClientProjectSearch'
import type { ClientProject } from '@/lib/clientProjectsDb'

const buttonClass =
  'text-xs font-semibold tracking-wide text-[#7a7a7a] uppercase underline underline-offset-4'

type LookUpMyProjectButtonProps = {
  email: string
  projectTitle?: string
  onFound: (project: ClientProject) => void
  className?: string
}

export function LookUpMyProjectButton({
  email,
  projectTitle = '',
  onFound,
  className,
}: LookUpMyProjectButtonProps) {
  const { openClientProjectSearch } = useClientProjectSearch()

  const initialQuery = [email.trim(), projectTitle.trim()]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      onClick={() =>
        openClientProjectSearch({
          initialQuery,
          onSelect: onFound,
        })
      }
      className={className ?? buttonClass}
    >
      Look up my project
    </button>
  )
}