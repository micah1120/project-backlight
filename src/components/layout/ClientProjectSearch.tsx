import { Loader2, Search, X } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { toast } from 'sonner'

import {
  searchClientProjects,
  type ClientProject,
} from '@/lib/clientProjectsDb'
import { cn } from '@/lib/utils'

type OpenClientProjectSearchOptions = {
  initialQuery?: string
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
  const [query, setQuery] = useState('')
  const [intent, setIntent] = useState<
    'agreement' | 'payment' | 'general'
  >('general')
  const [results, setResults] = useState<ClientProject[]>([])
  const [loading, setLoading] = useState(false)
  const onSelectRef = useRef<((project: ClientProject) => void) | null>(null)
  const titleId = useId()
  const searchId = useId()

  const runSearch = useCallback(async (term: string) => {
    setLoading(true)
    try {
      const rows = await searchClientProjects(term)
      setResults(rows)
    } finally {
      setLoading(false)
    }
  }, [])

  const openClientProjectSearch = useCallback(
    (options: OpenClientProjectSearchOptions) => {
      onSelectRef.current = options.onSelect
      setIntent(options.intent ?? 'general')
      setQuery(options.initialQuery?.trim() ?? '')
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

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      void runSearch(query)
    }, 280)
    return () => window.clearTimeout(timer)
  }, [open, query, runSearch])

  const pickProject = (project: ClientProject) => {
    onSelectRef.current?.(project)
    const action =
      intent === 'agreement'
        ? 'Opening agreement'
        : intent === 'payment'
          ? 'Opening payment'
          : 'Project selected'
    toast.message(action, {
      description: `${project.projectTitle} — $${project.quoteTotal.toLocaleString()}`,
    })
    setOpen(false)
    onSelectRef.current = null
  }

  const searchCopy =
    intent === 'agreement'
      ? {
          eyebrow: 'Sign agreement',
          title: 'Find your project',
          lead: 'Search by email, name, business, or project title. Select your record to open the agreement with your quote on file.',
        }
      : intent === 'payment'
        ? {
            eyebrow: 'Make a payment',
            title: 'Find your project',
            lead: 'Search by email, name, business, or project title. Select your record to open checkout with your quote on file.',
          }
        : {
            eyebrow: 'Client projects',
            title: 'Find your project',
            lead: 'Search studio records by name, email, business, or project title. Connected to the Client Projects database when live.',
          }

  return (
    <ClientProjectSearchContext.Provider
      value={{ openClientProjectSearch, isOpen: open }}
    >
      {children}
      {open
        ? createPortal(
            <div className="fixed inset-0 z-[88] overflow-y-auto overscroll-contain bg-black/60">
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
                className="relative z-10 mb-8 flex w-full max-w-3xl flex-col rounded-2xl bg-white px-6 py-8 shadow-[0_24px_60px_rgba(0,0,0,0.22)] sm:max-h-[min(90dvh,800px)] sm:px-10 sm:py-10"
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

                <label
                  htmlFor={searchId}
                  className="relative mt-8 block border-b-4 border-black pb-2"
                >
                  <span className="sr-only">Search client projects</span>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-0 size-6 -translate-y-1/2 text-black sm:size-7"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                  <input
                    id={searchId}
                    type="search"
                    autoFocus
                    placeholder="Search by email, name, or project…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full bg-transparent py-2 pr-2 pl-10 font-display text-2xl font-bold text-black outline-none placeholder:font-sans placeholder:text-lg placeholder:font-normal placeholder:text-[#bbb] sm:pl-11 sm:text-3xl"
                  />
                </label>

                <div className="mt-6 min-h-0 flex-1 overflow-y-auto">
                  {loading ? (
                    <p className="flex items-center justify-center gap-2 py-16 text-sm text-[#999]">
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Searching Client Projects…
                    </p>
                  ) : results.length === 0 ? (
                    <p className="py-16 text-center text-sm leading-7 text-[#999]">
                      No projects match that search. Try another email or
                      project name, or contact the studio if you need a record
                      added.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#eee]">
                      {results.map((project) => (
                        <li key={project.id}>
                          <button
                            type="button"
                            onClick={() => pickProject(project)}
                            className="flex w-full flex-col gap-1 py-5 text-left transition-colors hover:bg-[#fafafa] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-2"
                          >
                            <div>
                              <p className="font-heading text-xl text-black">
                                {project.projectTitle}
                              </p>
                              <p className="mt-1 text-sm text-[#666]">
                                {project.name}
                                {project.businessName
                                  ? ` · ${project.businessName}`
                                  : null}
                              </p>
                              <p className="mt-0.5 text-xs text-[#999]">
                                {project.email} · {project.phone}
                                {project.serviceType
                                  ? ` · ${project.serviceType}`
                                  : null}
                              </p>
                            </div>
                            <p
                              className={cn(
                                'shrink-0 text-lg font-semibold text-black',
                                'sm:text-right',
                              )}
                            >
                              ${project.quoteTotal.toLocaleString()}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <p className="mt-4 text-center text-xs leading-5 text-[#999]">
                  Demo data in memory today — same search will query Supabase{' '}
                  <code className="text-[11px]">client_projects</code> when
                  connected.
                </p>
              </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </ClientProjectSearchContext.Provider>
  )
}