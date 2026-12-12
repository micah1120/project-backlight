import { LogIn } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { useInlineCms } from '@/lib/inline-cms/InlineCmsContext'

export type WebsitePortalProps = {
  businessName: string
  logo?: ReactNode
  /** Tailwind classes for the primary button (client brand color). */
  buttonClassName?: string
  redirectTo?: string
  forgotPasswordHref?: string
}

export function WebsitePortalPage({
  businessName,
  logo,
  buttonClassName = 'bg-[#ea580c] hover:bg-[#c2410c]',
  redirectTo = '/',
  forgotPasswordHref,
}: WebsitePortalProps) {
  const cms = useInlineCms()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (cms.session) navigate(redirectTo, { replace: true })
  }, [cms.session, navigate, redirectTo])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await cms.signIn(identifier.trim(), password)
      toast.success('Edit mode on — click dashed text or images')
      navigate(redirectTo, { replace: true })
    } catch {
      toast.error('Sign in failed. Check your email and password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-[#eef1f6] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-10">
        <div className="flex flex-col items-center text-center">
          {logo ? (
            logo
          ) : (
            <span className="font-display text-lg font-bold text-[#1e3a5f]">
              {businessName}
            </span>
          )}
          <h1 className="mt-6 font-display text-2xl font-bold text-[#1e3a5f]">
            Website Portal
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#64748b]">
            Sign in to open your site in edit mode. Click any outlined text or
            image, change it, and hit Save &amp; publish. Updates go live
            instantly.
          </p>
        </div>

        <form onSubmit={(e) => void onSubmit(e)} className="mt-8 space-y-3">
          <input
            type="text"
            autoComplete="username"
            required
            placeholder="Username or email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full rounded-lg border border-[#e2e8f0] px-4 py-3 text-sm text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#1e3a5f]"
          />
          <input
            type="password"
            autoComplete="current-password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-[#e2e8f0] px-4 py-3 text-sm text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#1e3a5f]"
          />
          <button
            type="submit"
            disabled={busy}
            className={`mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${buttonClassName}`}
          >
            <LogIn className="size-4" strokeWidth={2} aria-hidden />
            {busy ? 'Signing in…' : 'Sign in to edit my site'}
          </button>
        </form>

        <div className="mt-6 flex justify-between text-sm font-semibold">
          <Link
            to={forgotPasswordHref ?? '/contact'}
            className="text-[#2563eb] hover:underline"
          >
            Forgot username?
          </Link>
          <Link
            to={forgotPasswordHref ?? '/contact'}
            className="text-[#2563eb] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
      </div>
    </div>
  )
}