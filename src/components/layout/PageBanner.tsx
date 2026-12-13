import { useEffect, useState, type ReactNode } from 'react'

import { usePageIntroDone } from '@/components/layout/PageIntro'
import { cn } from '@/lib/utils'

const EYEBROW_STEP_MS = 55
const TITLE_STEP_MS = 70

function usePageSettled() {
  const introDone = usePageIntroDone()
  const [loaded, setLoaded] = useState(
    () => document.readyState === 'complete',
  )

  useEffect(() => {
    if (document.readyState === 'complete') {
      setLoaded(true)
      return
    }
    const onLoad = () => setLoaded(true)
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [])

  return introDone && loaded
}

type PageBannerProps = {
  eyebrow: string
  title: string
  subtext?: string
  variant?: 'default' | 'inverse'
  beforeTitle?: ReactNode
  staggerTitle?: boolean
  compact?: boolean
  /** Left on small screens, centered from the md breakpoint up. */
  align?: 'center' | 'start'
}

function eyebrowLeadMs(line: string) {
  let index = 0
  const words = line.split(' ')
  words.forEach((word, wordIndex) => {
    index += [...word].length
    if (wordIndex < words.length - 1) index += 1
  })
  return Math.max(0, index - 1) * EYEBROW_STEP_MS + 180
}

function EyebrowText({ text, replayKey }: { text: string; replayKey: string }) {
  let index = 0
  return text.split(' ').map((word, wordIndex) => {
    const chars = [...word].map((char) => {
      const delay = index * EYEBROW_STEP_MS
      index += 1
      return (
        <span
          key={`${replayKey}-${delay}`}
          className="banner-eyebrow-char"
          style={{ animationDelay: `${delay}ms` }}
          aria-hidden
        >
          {char}
        </span>
      )
    })
    index += 1
    return (
      <span key={`${replayKey}-word-${wordIndex}`}>
        {wordIndex > 0 ? ' ' : null}
        <span className="title-word">{chars}</span>
      </span>
    )
  })
}

export function RevealEyebrow({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const settled = usePageSettled()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!settled) {
      setReady(false)
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setReady(true)
      return
    }
    const frame = window.requestAnimationFrame(() => setReady(true))
    return () => window.cancelAnimationFrame(frame)
  }, [settled, text])

  return (
    <p
      aria-label={text}
      className={cn('banner-eyebrow', ready && 'is-playing', className)}
    >
      <EyebrowText text={text} replayKey={text} />
    </p>
  )
}

function TitleText({
  title,
  stagger,
}: {
  title: string
  stagger?: boolean
}) {
  if (!stagger) return title

  let index = 0
  return title.split(' ').map((word, wordIndex) => {
    const chars = [...word].map((char) => {
      const delay = index * TITLE_STEP_MS
      index += 1
      return (
        <span
          key={`${title}-${delay}`}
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
      <span key={`${title}-word-${wordIndex}`}>
        {wordIndex > 0 ? ' ' : null}
        <span className="title-word">{chars}</span>
      </span>
    )
  })
}

export function RevealHeading({
  text,
  className,
  as: Tag = 'h1',
}: {
  text: string
  className?: string
  as?: 'h1' | 'h2'
}) {
  const settled = usePageSettled()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!settled) {
      setReady(false)
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setReady(true)
      return
    }
    const frame = window.requestAnimationFrame(() => setReady(true))
    return () => window.cancelAnimationFrame(frame)
  }, [settled, text])

  return (
    <Tag
      aria-label={text}
      className={cn('reveal-title', ready && 'is-ready', className)}
    >
      <TitleText title={text} stagger />
    </Tag>
  )
}

export function PageBanner({
  eyebrow,
  title,
  subtext,
  variant = 'inverse',
  beforeTitle,
  staggerTitle = true,
  compact = false,
  align = 'center',
}: PageBannerProps) {
  const inverse = variant === 'inverse'
  const settled = usePageSettled()
  const [ready, setReady] = useState(false)
  const play = staggerTitle && settled

  useEffect(() => {
    if (!play) return
    setReady(false)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const wait = reduce ? 0 : eyebrowLeadMs(eyebrow)
    const timeoutId = window.setTimeout(() => setReady(true), wait)
    return () => window.clearTimeout(timeoutId)
  }, [play, eyebrow, title])

  return (
    <section
      className={cn(
        'px-6 pt-10 md:pt-14',
        align === 'start' ? 'text-left md:text-center' : 'text-center',
        compact ? 'pb-0' : 'pb-10 md:pb-14',
        staggerTitle && 'banner-intro',
        staggerTitle && ready && 'is-ready',
        inverse && 'bg-black text-white',
      )}
    >
      <p
        aria-label={staggerTitle ? eyebrow : undefined}
        className={cn(
          'font-display text-sm font-bold tracking-[0.22em] uppercase',
          staggerTitle && 'banner-eyebrow',
          play && 'is-playing',
          inverse ? 'text-white/85' : 'text-black',
        )}
      >
        {staggerTitle ? <EyebrowText text={eyebrow} replayKey={title} /> : eyebrow}
      </p>
      {beforeTitle ? (
        <div
          className={cn(
            'mt-4 flex flex-col items-center gap-4 md:mt-6',
            align === 'start'
              ? 'sm:flex-row sm:justify-start md:justify-center'
              : 'sm:flex-row sm:justify-center',
          )}
        >
          {beforeTitle}
          <h1
            aria-label={staggerTitle ? title : undefined}
            className={cn(
              'font-heading min-w-0 text-center text-4xl md:text-5xl',
              inverse ? 'text-white' : 'text-black',
            )}
          >
            <TitleText title={title} stagger={staggerTitle} />
          </h1>
        </div>
      ) : (
        <h1
          aria-label={staggerTitle ? title : undefined}
          className={cn(
            'font-heading mt-4 text-4xl md:text-5xl',
            inverse ? 'text-white' : 'text-black',
          )}
        >
          <TitleText title={title} stagger={staggerTitle} />
        </h1>
      )}
      {subtext ? (
        <p
          className={cn(
            'category-banner-subtext mx-auto mt-5 max-w-2xl text-base leading-8 md:text-lg',
            align === 'start' ? 'text-left md:text-center' : 'text-center',
            inverse ? 'text-white/70' : 'text-[#444]',
          )}
        >
          {subtext}
        </p>
      ) : null}
    </section>
  )
}
