import { Link } from 'react-router-dom'

import { LoginForm } from '@/components/forms/LoginForm'
import { isSupabaseConfigured } from '@/lib/supabase'

export function LoginPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
        Studio
      </p>
      <h1 className="font-heading mt-2 text-center text-3xl text-black">
        Sign in
      </h1>
      <p className="mt-3 text-center text-sm leading-relaxed text-[#666]">
        Dashboard access for Project Backlight.{' '}
        <Link
          to="/"
          className="font-semibold text-black underline underline-offset-4"
        >
          Back to site
        </Link>
      </p>

      {!isSupabaseConfigured ? (
        <p className="mt-8 rounded-2xl border border-dashed border-[#ddd] bg-[#fafafa] px-4 py-4 text-sm text-[#666]">
          Add Supabase keys to <code className="text-black">.env.local</code>{' '}
          (see <code className="text-black">.env.example</code>) to enable sign-in.
        </p>
      ) : (
        <div className="mt-8 rounded-2xl border border-[#eee] bg-white px-6 py-8 shadow-[0_12px_40px_rgba(0,0,0,0.07)] sm:px-8">
          <LoginForm />
        </div>
      )}
    </section>
  )
}