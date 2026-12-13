import { Loader2, Search, X } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { toast } from 'sonner'

import {
  findClientProjectById,
  type ClientProject,
} from '@/lib/clientProjectsDb'
import { useModalOverlayScrollReset } from '@/components/layout/ModalScrollHint'
import { jumboButtonClassName } from '@/lib/jumboButton'
import { cn } from '@/lib/utils'

type OpenClientProjectSearchOptions = {
  onSelect: (project: ClientProject) => void
  intent?: 'agreement' | 'payment' | 'general'
}

type ClientProjectSearchContextValue = {
  openClientProjectSearch: (options: OpenClientProjectSearchOptions) => void
  isOpen: boolean
}

const ClientProjectSearchContext =
  createContext<ClientProjectSearchContextValue | null>(null)

export function useClientProjectSearch() {
  const value = useContext(ClientProjectSearchContext)
  if (!value) {
    throw new Error(
      'useClientProjectSearch must be used within ClientProjectSearchProvider',
    )
  }
  return value
}

export function ClientProjectSearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const overlayRef = useModalOverlayScrollReset(open)
  const [query, setQuery] = useState('')
  const [intent, setIntent] = useState<
    'agreement' | 'payment' | 'general'
  >('general')
  const [match, setMatch] = useState<ClientProject | null>(null)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const onSelectRef = useRef<((project: ClientProject) => void) | null>(null)
  const titleId = useId()
  const searchId = useId()

  const openClientProjectSearch = useCallback(
    (options: OpenClientProjectSearchOptions) => {
      onSelectRef.current = options.onSelect
      setIntent(options.intent ?? 'general')
      setQuery('')
      setMatch(null)
      setSearched(false)
      setOpen(true)
    },
    [],
  )

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const lookup = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setSearched(true)
    setMatch(null)
    try {
      const project = await findClientProjectById(query)
      setMatch(project)
    } finally {
      setLoading(false)
    }
  }

  const pickProject = (project: ClientProject) => {
    onSelectRef.current?.(project)
    const action =
      intent === 'agreement'
        ? project.signedAgreement
          ? "You've already signed"
          : 'Opening agreement'
        : intent === 'payment'
          ? 'Opening payment'
          : 'Project selected'
    toast.message(action, {
      description: `${project.projectTitle} · ${project.id}`,
    })
    setOpen(false)
    onSelectRef.current = null
  }

  const searchCopy =
    intent === 'agreement'
      ? {
          eyebrow: 'Sign agreement',
          title: 'Find your project',
          lead: 'Enter the project ID from your inquiry. That ID opens only your record.',
        }
      : intent === 'payment'
        ? {
            eyebrow: 'Make a payment',
            title: 'Find your project',
            lead: 'Enter the project ID from your inquiry or agreement. That ID opens only your record.',
          }
        : {
            eyebrow: 'Client projects',
            title: 'Find your project',
            lead: 'Enter the project ID assigned when your project was created. I do not list other clients.',
          }

  return (
    <ClientProjectSearchContext.Provider
      value={{ openClientProjectSearch, isOpen: open }}
    >
      {children}
      {open
        ? createPortal(
            <div
              ref={overlayRef}
              className="fixed inset-0 z-[88] overflow-y-auto overscroll-contain bg-black/60"
            >
              <button
                type="button"
                aria-label="Close project search"
                className="absolute inset-0 min-h-full w-full cursor-default"
                onMouseDown={() => setOpen(false)}
              />
              <div className="relative flex min-h-full items-start justify-center px-4 py-6 sm:px-6 sm:pb-12 sm:pt-10">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 mb-8 flex w-full max-w-xl flex-col rounded-2xl bg-white px-6 py-8 shadow-[0_24px_60px_rgba(0,0,0,0.22)] sm:px-10 sm:py-10"
              >
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="absolute top-4 right-4 text-black"
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>

                <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#7a7a7a] uppercase">
                  {searchCopy.eyebrow}
                </p>
                <h2
                  id={titleId}
                  className="font-heading mt-2 text-center text-3xl text-black sm:text-4xl"
                >
                  {searchCopy.title}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-center text-sm leading-7">
                  {searchCopy.lead}
                </p>

                <form onSubmit={(event) => void lookup(event)} className="mt-8">
                  <label htmlFor={searchId} className="sr-only">
                    Project ID
                  </label>
                  <div className="relative border-b-4 border-black pb-2">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-0 size-6 -translate-y-1/2 text-black sm:size-7"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                    <input
                      id={searchId}
                      type="text"
                      autoFocus
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      placeholder="Project ID"
                      value={query}
                      onChange={(event) => {
                        setQuery(event.target.value.toUpperCase())
                        setSearched(false)
                        setMatch(null)
                      }}
                      className="w-full bg-transparent py-2 pr-2 pl-10 font-display text-2xl font-bold tracking-[0.08em] text-black uppercase outline-none placeholder:font-sans placeholder:text-lg placeholder:font-normal placeholder:tracking-normal placeholder:text-[#bbb] sm:pl-11 sm:text-3xl"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !query.trim()}
                    className={jumboButtonClassName('mt-6')}
                  >
                    {loading ? 'Looking up…' : 'Look up'}
                  </button>
                </form>

                <div className="mt-6">
                  {loading ? (
                    <p className="flex items-center justify-center gap-2 py-10 text-sm text-[#999]">
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Checking that project ID…
                    </p>
                  ) : match ? (
                    <button
                      type="button"
                      onClick={() => pickProject(match)}
                      className="flex w-full flex-col gap-1 rounded-xl border border-[#eee] px-4 py-5 text-left transition-colors hover:bg-[#fafafa] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <div>
                        <p className="font-heading text-xl text-black">
                          {match.projectTitle}
                        </p>
                        <p className="mt-1 text-sm text-[#666]">
                          {match.name}
                          {match.businessName ? ` · ${match.businessName}` : null}
                        </p>
                        <p className="mt-0.5 text-xs tracking-[0.08em] text-[#999] uppercase">
                          {match.id}
                        </p>
                      </div>
                      <p
                        className={cn(
                          'shrink-0 text-lg font-semibold text-black',
                          'sm:text-right',
                        )}
                      >
                        ${match.quoteTotal.toLocaleString()}
                      </p>
                    </button>
                  ) : searched ? (
                    <p className="py-10 text-center text-sm leading-7 text-[#999]">
                      No project matches that ID. Check the code from your
                      inquiry or agreement.
                    </p>
                  ) : (
                    <p className="py-10 text-center text-sm leading-7 text-[#999]">
                      Your project ID looks like PB- followed by 8 characters.
                      It was assigned when your project was created.
                    </p>
                  )}
                </div>
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </ClientProjectSearchContext.Provider>
  )
}
