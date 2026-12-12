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

function IntroLine({ lines }: { lines: string[] }) {
  let index = 0
  return lines.map((line, lineIndex) => (
    <span key={line} className={lineIndex > 0 ? 'mt-1 block' : 'block'}>
      {line.split(' ').map((word, wordIndex) => {
        const chars = [...word].map((char) => {
          const delay = index * CHAR_STEP_MS
          index += 1
          return (
            <span
              key={`${lineIndex}-${wordIndex}-${delay}`}
              className="intro-char"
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
      })}
    </span>
  ))
}

function IntroOverlay({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = reduce ? 700 : lastCharDelay(siteConfig.slogan) + CHAR_FADE_MS + HOLD_MS
    const fade = reduce ? 240 : FADE_OUT_MS
    const leaveTimer = window.setTimeout(() => setLeaving(true), hold)
    const doneTimer = window.setTimeout(onDone, hold + fade)
    return () => {
      document.body.style.overflow = previous
      window.clearTimeout(leaveTimer)
      window.clearTimeout(doneTimer)
    }
  }, [onDone])

  return (
    <div
      className={cn(
        'page-intro fixed inset-0 z-[100] flex items-center justify-center bg-black px-4 sm:px-6',
        leaving && 'is-leaving',
      )}
    >
      <div className="flex max-w-[calc(100vw-2rem)] flex-col items-center gap-8 sm:max-w-[calc(100vw-3rem)]">
        <p
          aria-label={siteConfig.name}
          className="font-logo inline-flex items-center gap-x-2.5 text-[22px] leading-none font-medium tracking-[0.12em] text-white uppercase sm:gap-x-3 sm:text-[26px]"
        >
          <span>{siteConfig.wordmark.lead}</span>
          <Smartphone
            className="size-[1.5em] shrink-0 -translate-y-[0.16em]"
            strokeWidth={1.5}
            aria-hidden
          />
          <span>{siteConfig.wordmark.accent}</span>
        </p>
        <p
          aria-label={siteConfig.slogan}
          className="page-intro-line text-center text-[clamp(10px,3.15vw,1.375rem)] leading-relaxed whitespace-nowrap text-white uppercase"
        >
          <IntroLine lines={[siteConfig.slogan]} />
        </p>
      </div>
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
