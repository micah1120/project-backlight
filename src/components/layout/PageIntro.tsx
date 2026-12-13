import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { Smartphone } from 'lucide-react'

import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

const CHAR_STEP_MS = 46
const CHAR_FADE_MS = 1100
const ICON_FADE_MS = 4600
const HOLD_MS = 520
const FADE_OUT_MS = 900

const IntroDoneContext = createContext(true)

export function usePageIntroDone() {
  return useContext(IntroDoneContext)
}

function lastCharDelay(line: string) {
  let index = 0
  const words = line.split(' ')
  words.forEach((word, wordIndex) => {
    index += [...word].length
    if (wordIndex < words.length - 1) index += 1
  })
  return Math.max(0, index - 1) * CHAR_STEP_MS
}

function animatedWordChars(word: string, startIndex: number) {
  let index = startIndex
  const chars = [...word].map((char) => {
    const delay = index * CHAR_STEP_MS
    index += 1
    return (
      <span
        key={`${word}-${delay}`}
        className="intro-char"
        style={{ animationDelay: `${delay}ms` }}
        aria-hidden
      >
        {char}
      </span>
    )
  })
  return { chars, nextIndex: index }
}

function IntroOverlay({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)
  const { lead, accent } = siteConfig.wordmark
  const wordmarkLine = `${lead} ${accent}`
  const leadChars = animatedWordChars(lead, 0)
  const accentChars = animatedWordChars(accent, leadChars.nextIndex + 1)
  const textDoneMs = lastCharDelay(wordmarkLine) + CHAR_FADE_MS
  const iconDelayMs = Math.round(textDoneMs * 0.35)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = reduce
      ? 700
      : Math.max(textDoneMs + HOLD_MS, iconDelayMs + ICON_FADE_MS + 280)
    const fade = reduce ? 240 : FADE_OUT_MS
    const leaveTimer = window.setTimeout(() => setLeaving(true), hold)
    const doneTimer = window.setTimeout(onDone, hold + fade)
    return () => {
      document.body.style.overflow = previous
      window.clearTimeout(leaveTimer)
      window.clearTimeout(doneTimer)
    }
  }, [iconDelayMs, onDone, textDoneMs])

  return (
    <div
      className={cn(
        'page-intro fixed inset-0 z-[100] flex items-center justify-center bg-black px-4 sm:px-6',
        leaving && 'is-leaving',
      )}
    >
      <p
        aria-label={siteConfig.name}
        className="font-logo inline-flex max-w-[calc(100vw-2rem)] items-center gap-x-2.5 text-[22px] leading-none font-medium tracking-[0.12em] text-white uppercase sm:max-w-[calc(100vw-3rem)] sm:gap-x-3 sm:text-[26px]"
      >
        <span className="title-word">{leadChars.chars}</span>
        <Smartphone
          className="intro-mark size-[1.5em] shrink-0 -translate-y-[0.16em]"
          strokeWidth={1.5}
          style={{
            animationDelay: `${iconDelayMs}ms`,
            animationDuration: `${ICON_FADE_MS}ms`,
          }}
          aria-hidden
        />
        <span className="title-word">{accentChars.chars}</span>
      </p>
    </div>
  )
}

export function PageIntro({ children }: { children: ReactNode }) {
  const [done, setDone] = useState(false)
  const finish = useCallback(() => setDone(true), [])

  return (
    <IntroDoneContext.Provider value={done}>
      {children}
      {done ? null : <IntroOverlay onDone={finish} />}
    </IntroDoneContext.Provider>
  )
}
