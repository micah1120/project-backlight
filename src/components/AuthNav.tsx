import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { isSupabaseConfigured } from '@/lib/supabase'
import { cn } from '@/lib/utils'

type AuthNavProps = {
  className?: string
  onNavigate?: () => void
}

export function AuthNav({ className, onNavigate }: AuthNavProps) {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()

  if (!isSupabaseConfigured) {
    return null
  }

  if (loading) {
    return (
      <span className={cn('text-sm text-muted-foreground', className)}>
        …
      </span>
    )
  }

  if (user) {
    return (
      <div className={cn('flex flex-col gap-2 sm:flex-row sm:items-center', className)}>
        <Link
          to="/dashboard/projects"
          onClick={onNavigate}
          className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Dashboard
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={async () => {
            await signOut()
            toast.success('Signed out')
            onNavigate?.()
            navigate('/')
          }}
        >
          Sign out
        </Button>
      </div>
    )
  }

  return (
    <Link
      to="/login"
      onClick={onNavigate}
      className={cn(
        'rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
        className,
      )}
    >
      Login
    </Link>
  )
}