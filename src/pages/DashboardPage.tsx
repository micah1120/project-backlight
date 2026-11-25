import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { useProfile } from '@/hooks/useProfile'

export function DashboardPage() {
  const { signOut } = useAuth()
  const { data: profile, isLoading, isError, error } = useProfile()

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            Dashboard
          </h1>
          <p className="mt-2 text-muted-foreground">
            Protected route — sample TanStack Query via{' '}
            <code className="text-sm text-foreground">useProfile()</code>.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            await signOut()
            toast.success('Signed out')
          }}
        >
          Sign out
        </Button>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-6 text-card-foreground">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading profile…</p>
        ) : isError ? (
          <p className="text-sm text-destructive">
            {(error as Error).message || 'Failed to load profile.'}
          </p>
        ) : (
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">User ID</dt>
              <dd className="font-mono text-xs sm:text-sm">{profile?.id}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd>{profile?.email ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Last sign-in</dt>
              <dd>
                {profile?.last_sign_in_at
                  ? new Date(profile.last_sign_in_at).toLocaleString()
                  : '—'}
              </dd>
            </div>
          </dl>
        )}
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        <Link to="/" className="text-primary underline-offset-4 hover:underline">
          ← Home
        </Link>
      </p>
    </section>
  )
}