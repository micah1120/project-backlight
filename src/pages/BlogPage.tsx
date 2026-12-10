import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

import { PageBanner } from '@/components/layout/PageBanner'
import { usePageTitle } from '@/hooks/usePageTitle'

const emailSchema = z.email({ message: 'Enter a valid email' })

export function BlogPage() {
  usePageTitle('Journal')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const parsed = emailSchema.safeParse(email.trim())
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid email')
      return
    }
    setError(null)
    setSending(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    setSending(false)
    toast.success("You're on the list", {
      description: `We'll email ${parsed.data} when new journal posts go live.`,
    })
    setEmail('')
  }

  return (
    <>
      <PageBanner
        eyebrow="Journal"
        title="Notes on design and builds"
        variant="inverse"
      />
      <section className="mx-auto flex min-h-[52vh] max-w-xl flex-col items-center justify-center px-6 pt-16 pb-32 text-center md:pt-20 md:pb-40">
        <div className="relative flex size-20 items-center justify-center motion-reduce:animate-none">
          <span
            className="absolute inline-flex size-16 animate-ping rounded-full bg-[#7a7a7a]/20 motion-reduce:animate-none"
            aria-hidden
          />
          <span
            className="relative inline-flex size-14 items-center justify-center rounded-full border border-[#eee] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
            aria-hidden
          >
            <svg
              className="size-6 animate-pulse text-[#7a7a7a] motion-reduce:animate-none"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M12 2.5 13.4 8.6 19.5 10 13.4 11.4 12 17.5 10.6 11.4 4.5 10 10.6 8.6 12 2.5Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M18.2 4.2 18.8 6.4 21 7 18.8 7.6 18.2 9.8 17.6 7.6 15.4 7 17.6 6.4 18.2 4.2Z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        <h2 className="font-heading mt-10 text-3xl text-black sm:text-4xl md:text-5xl">
          Good stuff coming soon!
        </h2>
        <p className="mt-4 text-base leading-8">
          We&apos;re writing notes on design, build, and running a small studio.
          Check back soon — or leave your email and we&apos;ll let you know when
          the first articles land.
        </p>

        <form onSubmit={(e) => void onSubmit(e)} className="mt-10 w-full max-w-md">
          <label className="sr-only" htmlFor="journal-email">
            Email
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <input
              id="journal-email"
              type="email"
              autoComplete="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 border-0 border-b border-[#ddd] bg-transparent py-3 text-sm text-black outline-none placeholder:text-[#999] focus:border-black sm:border sm:border-[#ddd] sm:px-4 sm:focus:border-black"
            />
            <button
              type="submit"
              disabled={sending}
              className="bg-black px-6 py-3 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#7a7a7a] disabled:opacity-60"
            >
              {sending ? 'Subscribing…' : 'Subscribe'}
            </button>
          </div>
          {error ? (
            <p className="mt-2 text-left text-xs text-red-700">{error}</p>
          ) : null}
        </form>
      </section>
    </>
  )
}