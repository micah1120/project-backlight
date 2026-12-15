import type { Session, SupabaseClient } from '@supabase/supabase-js'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { fetchContentMap } from '@/lib/inline-cms/contentApi'
import { resolveInlineCmsConfig } from '@/lib/inline-cms/resolveConfig'
import type { InlineCmsConfig, ResolvedInlineCmsConfig, SiteContentRow } from '@/lib/inline-cms/types'

type InlineCmsContextValue = {
  client: SupabaseClient
  config: ResolvedInlineCmsConfig
  session: Session | null
  editMode: boolean
  content: Map<string, SiteContentRow>
  refreshContent: () => Promise<void>
  getText: (key: string, fallback: string) => string
  getImage: (key: string, fallback: string) => string
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const InlineCmsContext = createContext<InlineCmsContextValue | null>(null)

export function useInlineCms() {
  const ctx = useContext(InlineCmsContext)
  if (!ctx) {
    throw new Error('useInlineCms must be used within InlineCmsProvider')
  }
  return ctx
}

export function useInlineCmsOptional() {
  return useContext(InlineCmsContext)
}

export function InlineCmsProvider({
  client,
  config,
  children,
}: {
  client: SupabaseClient
  config: InlineCmsConfig
  children: ReactNode
}) {
  const resolved = useMemo(() => resolveInlineCmsConfig(config), [config])
  const [session, setSession] = useState<Session | null>(null)
  const [content, setContent] = useState<Map<string, SiteContentRow>>(new Map())

  const refreshContent = useCallback(
    async (options?: { notifyOnError?: boolean }) => {
      try {
        const map = await fetchContentMap(client)
        setContent(map)
      } catch (err) {
        if (import.meta.env.DEV) {
          console.warn('Inline CMS: could not load site_content', err)
        }
        if (options?.notifyOnError) {
          toast.error('Could not load saved content')
        }
      }
    },
    [client],
  )

  useEffect(() => {
    client.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = client.auth.onAuthStateChange((_e, next) => {
      setSession(next)
    })
    return () => sub.subscription.unsubscribe()
  }, [client])

  useEffect(() => {
    void refreshContent()
  }, [refreshContent])

  const getText = useCallback(
    (key: string, fallback: string) => {
      const row = content.get(key)
      const saved = row?.text_value?.trim()
      return saved ? saved : fallback
    },
    [content],
  )

  const getImage = useCallback(
    (key: string, fallback: string) => {
      const row = content.get(key)
      const saved = row?.image_url?.trim()
      return saved ? saved : fallback
    },
    [content],
  )

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw error
    },
    [client],
  )

  const signOut = useCallback(async () => {
    const { error } = await client.auth.signOut()
    if (error) throw error
  }, [client])

  const value = useMemo<InlineCmsContextValue>(
    () => ({
      client,
      config: resolved,
      session,
      editMode: Boolean(session),
      content,
      refreshContent,
      getText,
      getImage,
      signIn,
      signOut,
    }),
    [
      client,
      resolved,
      session,
      content,
      refreshContent,
      getText,
      getImage,
      signIn,
      signOut,
    ],
  )

  return (
    <InlineCmsContext.Provider value={value}>{children}</InlineCmsContext.Provider>
  )
}

export function InlineCmsChrome() {
  const cms = useInlineCmsOptional()
  const navigate = useNavigate()
  if (!cms?.editMode) return null

  const bar = cms.config.theme.chromeBar

  return (
    <div
      className={`fixed bottom-4 left-4 z-[70] flex max-w-[calc(100vw-2rem)] items-stretch overflow-hidden rounded-full shadow-[0_12px_40px_rgba(15,23,42,0.35)] ${bar}`}
      role="status"
    >
      <p className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium sm:text-sm">
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-[#ea580c] text-[10px] font-bold">
          ✎
        </span>
        <span className="whitespace-nowrap">
          Editing — click any outlined item
        </span>
      </p>
      <button
        type="button"
        onClick={() => {
          void cms.signOut().then(() => navigate(cms.config.loginPath))
        }}
        className="border-l border-white/15 px-4 py-2.5 text-xs font-semibold tracking-[0.08em] uppercase transition-colors hover:bg-white/10 sm:text-sm"
      >
        Log out
      </button>
    </div>
  )
}