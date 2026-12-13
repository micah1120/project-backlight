import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { searchSite } from '@/lib/siteSearch'
import { cn } from '@/lib/utils'

const PLACEHOLDER = 'Search the site'
const CHAR_STEP_MS = 55

const GHOST_HINTS = [
  'Payments',
  'Services',
  'About',
  'Agreements',
  'Portfolio',
  'Contact',
  'Community',
  'Start a project',
  'Schedule a call',
  'Notes',
] as const

function SearchPlaceholder() {
  let index = 0
  return PLACEHOLDER.split(' ').map((word, wordIndex) => {
    const chars = [...word].map((char) => {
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
      <span key={word} className="title-word">
        {chars}
      </span>
    )
  })
}

function SearchPrompt() {
  return (
    <span className="inline-flex items-baseline gap-[0.28em]">
      <SearchPlaceholder />
    </span>
  )
}

const GHOST_HINT_DURATION_MS = 4200
/** Next hint begins before the previous finishes — keeps a continuous stream. */
const GHOST_HINT_INTERVAL_MS = 2450

type GhostHintLayer = {
  id: number
  hint: string
  active: boolean
}

function SearchGhostHints({
  onPick,
}: {
  onPick: (term: string) => void
}) {
  const [layers, setLayers] = useState<GhostHintLayer[]>([
    { id: 0, hint: GHOST_HINTS[0], active: true },
  ])
  const hintIndexRef = useRef(0)
  const layerIdRef = useRef(1)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const id = window.setInterval(() => {
      hintIndexRef.current =
        (hintIndexRef.current + 1) % GHOST_HINTS.length
      const nextId = layerIdRef.current
      layerIdRef.current += 1
      const hint = GHOST_HINTS[hintIndexRef.current]

      setLayers((current) => {
        const marked = current.map((layer) => ({ ...layer, active: false }))
        const next = [...marked, { id: nextId, hint, active: true }]
        return next.slice(-3)
      })
    }, GHOST_HINT_INTERVAL_MS)

    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      className="mt-10 grid min-h-[3.5rem] place-items-center text-center sm:mt-12 sm:min-h-[4.5rem] [&>*]:col-start-1 [&>*]:row-start-1"
      role="group"
      aria-label="Popular searches"
    >
      {layers.map((layer) => (
        <button
          key={layer.id}
          type="button"
          aria-label={`Search for ${layer.hint}`}
          className={cn(
            'search-ghost-hint search-ghost-hint-layer cursor-pointer border-0 bg-transparent p-0 text-2xl font-medium tracking-[0.16em] text-white/45 uppercase transition-colors hover:text-white/75 sm:text-3xl md:text-4xl',
            layer.active && 'is-active',
          )}
          style={{ animationDuration: `${GHOST_HINT_DURATION_MS}ms` }}
          onClick={() => onPick(layer.hint)}
        >
          {layer.hint}
        </button>
      ))}
    </div>
  )
}

type SearchOverlayProps = {
  open: boolean
  onClose: () => void
}

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')

  useEffect(() => {
    if (!open) {
      setQuery('')
      setDebounced('')
      return
    }
    inputRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => setDebounced(query), 200)
    return () => window.clearTimeout(timer)
  }, [open, query])

  const results = useMemo(
    () => (debounced.trim() ? searchSite(debounced) : []),
    [debounced],
  )

  const goTo = (href: string) => {
    onClose()
    navigate(href)
  }

  return (
    <div
      id="site-search"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className={cn(
        'search-modal fixed inset-0 z-[60] flex min-h-svh items-center justify-center overflow-y-auto bg-black/92 px-4 py-12 sm:py-16',
        open && 'is-open',
      )}
      aria-hidden={!open}
      onClick={onClose}
    >
      <div className="search-modal-close absolute top-8 right-4 z-10 sm:right-6">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onClose()
          }}
          aria-label="Close search"
          className="flex size-12 items-center justify-center rounded-full text-white transition-transform duration-300 ease-out hover:scale-105 hover:bg-white/10 sm:size-[3.25rem]"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-6 sm:size-7">
            <path
              d="M6.5 6.5 17.5 17.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M17.5 6.5 6.5 17.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      <form
        className="search-modal-panel w-full max-w-3xl text-left"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault()
          const value = inputRef.current?.value.trim() ?? ''
          if (!value) return
          if (results[0]) {
            goTo(results[0].href)
            return
          }
          goTo(`/portfolio?q=${encodeURIComponent(value)}`)
        }}
      >
        <div className="relative">
          <input
            ref={inputRef}
            type="search"
            name="q"
            placeholder=""
            aria-label="Search the site"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            className="w-full border-0 border-b-[5px] border-white bg-transparent py-2 text-center text-3xl text-white outline-none sm:text-5xl md:text-6xl"
          />
          {open && query.length === 0 ? (
            <span
              aria-hidden
              className="search-placeholder pointer-events-none absolute inset-0 flex items-center justify-center text-3xl text-white/50 sm:text-5xl md:text-6xl"
            >
              <SearchPrompt />
            </span>
          ) : null}
        </div>

        {open && query.length === 0 ? (
          <SearchGhostHints onPick={setQuery} />
        ) : null}

        <div className="mt-10 min-h-[120px]">
          {debounced.trim() && results.length === 0 ? (
            <p className="text-center text-sm text-white/70">
              No matches. Try another word or browse{' '}
              <Link
                to="/portfolio"
                onClick={onClose}
                className="underline underline-offset-4"
              >
                portfolio
              </Link>
              .
            </p>
          ) : null}

          {results.length > 0 ? (
            <ul
              className="max-h-[min(50vh,420px)] space-y-2 overflow-y-auto pr-1"
              role="listbox"
              aria-label="Search results"
            >
              {results.map((result) => (
                <li key={result.id} role="option">
                  <button
                    type="button"
                    onClick={() => goTo(result.href)}
                    className="flex w-full flex-col gap-0.5 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-left transition-colors hover:border-white/25 hover:bg-white/10 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <span>
                      <span className="font-heading text-lg text-white">
                        {result.title}
                      </span>
                      {result.snippet ? (
                        <span className="mt-1 block text-sm text-white/65">
                          {result.snippet}
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold tracking-[0.18em] text-white/50 uppercase">
                      {result.group}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

      </form>
    </div>
  )
}