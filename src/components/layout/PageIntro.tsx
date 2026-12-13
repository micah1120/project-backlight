import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

import { Smartphone } from 'lucide-react'

import { siteConfig } from '@/config/site'
import { cn } from '@/lib/utils'

const CHAR_STEP_MS = 34
const CHAR_FADE_MS = 760
const ICON_FADE_MS = 880
const HOLD_MS = 2000
const EXPLODE_MS = 620
const EXPLODE_STAGGER_STEP_MS = 16
const EXPLODE_STAGGER_SLOTS = 8
const MARK_EXPLODE_MS = 560
const MARK_EXPLODE_DELAY_MS = 48
const FLASH_MS = 90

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

function charExplodeStyle(charIndex: number) {
  const i = charIndex
  return {
    ['--explode-x' as string]: `${((i * 17) % 7 - 3) * 28}px`,
    ['--explode-y' as string]: `${-22 - (i % 4) * 14}px`,
    ['--explode-r' as string]: `${((i * 13) % 9 - 4) * 4}deg`,
    ['--explode-s' as string]: `${0.28 + (i % 3) * 0.06}`,
    ['--explode-stagger' as string]: `${(i % EXPLODE_STAGGER_SLOTS) * EXPLODE_STAGGER_STEP_MS}ms`,
  }
}

function animatedWordChars(word: string, startIndex: number) {
  let index = startIndex
  const chars = [...word].map((char) => {
    const delay = index * CHAR_STEP_MS
    const charIndex = index
    index += 1
    return (
      <span
        key={`${word}-${delay}`}
        className="intro-char"
        style={{
          ['--char-in-delay' as string]: `${delay}ms`,
          ...charExplodeStyle(charIndex),
        }}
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
  const [flash, setFlash] = useState(false)
  const { lead, accent } = siteConfig.wordmark
  const wordmarkLine = `${lead} ${accent}`
  const leadChars = animatedWordChars(lead, 0)
  const accentChars = animatedWordChars(accent, leadChars.nextIndex + 1)
  const textDoneMs = lastCharDelay(wordmarkLine) + CHAR_FADE_MS
  const iconDelayMs = lastCharDelay(lead) + 72
  const iconDoneMs = iconDelayMs + ICON_FADE_MS

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = reduce
      ? 480
      : Math.max(textDoneMs, iconDoneMs) + HOLD_MS
    const charOutro = EXPLODE_MS + (EXPLODE_STAGGER_SLOTS - 1) * EXPLODE_STAGGER_STEP_MS
    const markOutro = MARK_EXPLODE_MS + MARK_EXPLODE_DELAY_MS
    const explode = reduce ? 200 : Math.max(charOutro, markOutro)
    const flashMs = reduce ? 80 : FLASH_MS
    const leaveTimer = window.setTimeout(() => setLeaving(true), hold)
    const flashTimer = window.setTimeout(() => setFlash(true), hold + explode)
    const doneTimer = window.setTimeout(onDone, hold + explode + flashMs)
    return () => {
      document.body.style.overflow = previous
      window.clearTimeout(leaveTimer)
      window.clearTimeout(flashTimer)
      window.clearTimeout(doneTimer)
    }
  }, [iconDoneMs, onDone, textDoneMs])

  return (
    <div
      className={cn(
        'page-intro fixed inset-0 z-[100] flex items-center justify-center bg-black px-4 sm:px-6',
        leaving && 'is-leaving',
        flash && 'is-flash',
      )}
      style={
        {
          ['--intro-char-duration' as string]: `${CHAR_FADE_MS}ms`,
          ['--intro-explode-duration' as string]: `${EXPLODE_MS}ms`,
          ['--intro-mark-explode-duration' as string]: `${MARK_EXPLODE_MS}ms`,
          ['--intro-mark-explode-delay' as string]: `${MARK_EXPLODE_DELAY_MS}ms`,
        } as CSSProperties
      }
    >
      <p
        aria-label={siteConfig.name}
        className="page-intro-brand font-logo inline-flex max-w-[calc(100vw-2rem)] items-center gap-x-2 text-[22px] leading-none font-medium tracking-[0.12em] text-white uppercase sm:max-w-[calc(100vw-3rem)] sm:gap-x-2.5 sm:text-[26px] md:text-[30px] lg:text-[34px] [text-shadow:0_0_28px_rgba(255,255,255,0.12)]"
      >
        <span className="relative top-[0.14em] inline-block overflow-hidden sm:top-[0.16em]">
          <span className="title-word">{leadChars.chars}</span>
        </span>
        <Smartphone
          className="intro-mark size-[1.45em] shrink-0 sm:size-[1.58em]"
          strokeWidth={1.5}
          style={{
            ['--mark-in-delay' as string]: `${iconDelayMs}ms`,
            ['--mark-in-duration' as string]: `${ICON_FADE_MS}ms`,
          }}
          aria-hidden
        />
        <span className="relative top-[0.14em] inline-block overflow-hidden sm:top-[0.16em]">
          <span className="title-word">{accentChars.chars}</span>
        </span>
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
