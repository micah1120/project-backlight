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

const INTRO_START_DELAY_MS = 1000
const CHAR_STEP_MS = 64
const CHAR_FADE_MS = 1260
/** After the accent word finishes animating in, pause before explode. */
const POST_ACCENT_HOLD_MS = 1500
const EXPLODE_MS = 720
const EXPLODE_STAGGER_STEP_MS = 18
const EXPLODE_STAGGER_SLOTS = 8
const MARK_EXPLODE_MS = 220
const MARK_EXPLODE_DELAY_MS = 0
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
    const delay = INTRO_START_DELAY_MS + index * CHAR_STEP_MS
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
  const textRevealMs = lastCharDelay(wordmarkLine) + CHAR_FADE_MS
  const iconDelayMs = INTRO_START_DELAY_MS
  const iconDrawMs = textRevealMs
  const accentStartIndex = leadChars.nextIndex + 1
  const accentDoneMs =
    INTRO_START_DELAY_MS +
    (accentStartIndex + [...accent].length - 1) * CHAR_STEP_MS +
    CHAR_FADE_MS

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = reduce
      ? 480
      : accentDoneMs + POST_ACCENT_HOLD_MS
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
  }, [accentDoneMs, onDone])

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
        <span className="page-intro-word-wrap relative top-[0.14em] inline-block overflow-hidden sm:top-[0.16em]">
          <span className="title-word">{leadChars.chars}</span>
        </span>
        <Smartphone
          className="intro-mark icon-draw size-[1.45em] shrink-0 sm:size-[1.58em]"
          strokeWidth={1.5}
          style={{
            ['--mark-in-delay' as string]: `${iconDelayMs}ms`,
            ['--mark-draw-duration' as string]: `${iconDrawMs}ms`,
          }}
          aria-hidden
        />
        <span className="page-intro-word-wrap relative top-[0.14em] inline-block overflow-hidden sm:top-[0.16em]">
          <span className="title-word">{accentChars.chars}</span>
        </span>
      </p>
    </div>
  )
}

export function PageIntro({
  children,
  skip = false,
}: {
  children: ReactNode
  skip?: boolean
}) {
  const [done, setDone] = useState(skip)
  const finish = useCallback(() => setDone(true), [])

  if (skip) {
    return (
      <IntroDoneContext.Provider value={true}>{children}</IntroDoneContext.Provider>
    )
  }

  return (
    <IntroDoneContext.Provider value={done}>
      {children}
      {done ? null : <IntroOverlay onDone={finish} />}
    </IntroDoneContext.Provider>
  )
}
