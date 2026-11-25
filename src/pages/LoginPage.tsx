import { Link } from 'react-router-dom'

import { LoginForm } from '@/components/forms/LoginForm'
import { isSupabaseConfigured } from '@/lib/supabase'

export function LoginPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6 sm:py-20">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        Sign in
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Access your dashboard.{' '}
        <Link to="/" className="text-primary underline-offset-4 hover:underline">
          Back home
        </Link>
      </p>

      {!isSupabaseConfigured ? (
        <p className="mt-6 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Add Supabase keys to <code className="text-foreground">.env.local</code>{' '}
          (see <code className="text-foreground">.env.example</code>) to enable
          authentication.
        </p>
      ) : (
        <div className="mt-8">
          <LoginForm />
        </div>
      )}
    </section>
  )
}