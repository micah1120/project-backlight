import { CreditCard, FilePenLine, Sparkles, X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'

import { useClientAgreement } from '@/components/layout/ClientAgreement'
import { usePageIntroDone } from '@/components/layout/PageIntro'
import { useMakePayment } from '@/components/layout/MakePayment'
import { useStartProject } from '@/components/layout/StartProject'
import { capitalizeWord, cn } from '@/lib/utils'

const DISMISS_KEY = 'projectbacklight-home-intent-dismissed'
const SHOW_DELAY_MS = 3000
const CHAR_STEP_MS = 55
const CHAR_FADE_MS = 550
const BUTTON_STAGGER_MS = 160
const title = 'How Can I Help?'

function lastCharDelay(line: string) {
  let index = 0
  const words = line.split(' ')
  words.forEach((word, wordIndex) => {
    index += word.length
    if (wordIndex < words.length - 1) index += 1
  })
  return (index - 1) * CHAR_STEP_MS
}

const buttonLeadMs = lastCharDelay(title) + CHAR_FADE_MS

function TitleChars() {
  let index = 0
  return title.split(' ').map((word, wordIndex) => {
    const capped = capitalizeWord(word)
    const chars = [...capped].map((char) => {
      const delay = index * CHAR_STEP_MS
      index += 1
      return (
        <span
          key={`${wordIndex}-${delay}`}
          className="title-char"
          style={{ animationDelay: `${delay}ms` }}
          aria-hidden
        >
          {char}
        </span>
      )
    })
    index += 1
    return (
      <span key={word}>
        {wordIndex > 0 ? ' ' : null}
        <span className="title-word">{chars}</span>
      </span>
    )
  })
}

const options = [
  {
    id: 'project',
    label: 'Start a project',
    icon: Sparkles,
  },
  {
    id: 'payment',
    label: 'Make a payment',
    icon: CreditCard,
  },
  {
    id: 'agreement',
    label: 'Sign an agreement',
    icon: FilePenLine,
  },
] as const

export function HomeIntentModal() {
  const titleId = useId()
  const introDone = usePageIntroDone()
  const { openProject } = useStartProject()
  const { openPayment } = useMakePayment()
  const { openAgreementLookup } = useClientAgreement()
  const [open, setOpen] = useState(false)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (!introDone) return
    if (sessionStorage.getItem(DISMISS_KEY)) return
    let timeoutId = 0
    const arm = () => {
      timeoutId = window.setTimeout(() => {
        setOpen(true)
        requestAnimationFrame(() => setEntered(true))
      }, SHOW_DELAY_MS)
    }
    if (document.readyState === 'complete') {
      arm()
    } else {
      window.addEventListener('load', arm, { once: true })
    }
    return () => {
      window.clearTimeout(timeoutId)
      window.removeEventListener('load', arm)
    }
  }, [introDone])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1')
    setEntered(false)
    window.setTimeout(() => setOpen(false), 200)
  }

  const choose = (id: (typeof options)[number]['id']) => {
    dismiss()
    if (id === 'project') openProject()
    if (id === 'payment') openPayment()
    if (id === 'agreement') openAgreementLookup()
  }

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Dismiss"
        className={cn(
          'absolute inset-0 bg-black/45 transition-opacity duration-200',
          entered ? 'opacity-100' : 'opacity-0',
        )}
        onClick={dismiss}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'intent-intro relative w-full max-w-md rounded-2xl bg-white px-6 py-7 shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-all duration-300 ease-[cubic-bezier(0.22,1.2,0.36,1)] motion-reduce:transition-none sm:px-8 sm:py-8',
          entered && 'is-ready',
          entered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-95 opacity-0',
        )}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={dismiss}
          className="absolute top-4 right-4 text-[#999] transition-colors hover:text-black"
        >
          <X className="size-4" strokeWidth={1.5} />
        </button>
        <h2
          id={titleId}
          aria-label={title}
          className="font-heading px-8 text-center text-2xl text-black sm:text-3xl"
        >
          <TitleChars />
        </h2>
        <div className="mt-8 grid grid-cols-3 gap-2">
          {options.map(({ id, label, icon: Icon }, index) => (
            <button
              key={id}
              type="button"
              onClick={() => choose(id)}
              className="intent-action group flex flex-col items-center gap-3 px-1 py-2 text-center"
              style={{ animationDelay: `${buttonLeadMs + index * BUTTON_STAGGER_MS}ms` }}
            >
              <Icon
                className="size-6 text-black transition-colors group-hover:text-[#7a7a7a]"
                strokeWidth={1.5}
                aria-hidden
              />
              <span className="font-heading text-lg leading-tight text-black transition-colors group-hover:text-[#7a7a7a]">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}
