import { useEffect, useState, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

type PageBannerProps = {
  eyebrow: string
  title: string
  variant?: 'default' | 'inverse'
  beforeTitle?: ReactNode
  staggerTitle?: boolean
  compact?: boolean
  /** Left on small screens, centered from the md breakpoint up. */
  align?: 'center' | 'start'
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
      const delay = index * 110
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

export function PageBanner({
  eyebrow,
  title,
  variant = 'default',
  beforeTitle,
  staggerTitle = false,
  compact = false,
  align = 'center',
}: PageBannerProps) {
  const inverse = variant === 'inverse'
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!staggerTitle) return
    setReady(false)
    let timeoutId = 0
    const arm = () => {
      timeoutId = window.setTimeout(() => setReady(true), 500)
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
  }, [staggerTitle, title])

  return (
    <section
      className={cn(
        'px-6 pt-10 md:pt-14',
        align === 'start' ? 'text-left md:text-center' : 'text-center',
        beforeTitle || compact ? 'pb-0' : 'pb-10 md:pb-14',
        staggerTitle && 'banner-intro',
        staggerTitle && ready && 'is-ready',
        inverse && 'bg-black text-white',
      )}
    >
      <p
        className={cn(
          'font-display text-sm font-bold tracking-[0.22em] uppercase',
          inverse ? 'text-white/85' : 'text-black',
        )}
      >
        {eyebrow}
      </p>
      {beforeTitle ? (
        <div
          className={cn(
            'mt-6 flex items-center gap-4 md:mt-[100px]',
            align === 'start' ? 'justify-start md:justify-center' : 'justify-center',
          )}
        >
          {beforeTitle}
          <h1
            aria-label={staggerTitle ? title : undefined}
            className={cn(
              'font-heading min-w-0 text-left text-4xl md:text-5xl',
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
    </section>
  )
}
