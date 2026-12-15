import type { ReactNode } from 'react'

import { InlineCmsChrome, InlineCmsProvider } from '@/lib/inline-cms'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

const inlineCmsConfig = {
  storageBucket: 'site-media',
  loginPath: '/portal',
} as const

/** Inline CMS — only mount on demo/portal routes (not the whole marketing site). */
export function InlineCmsShell({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured || !supabase) {
    return <>{children}</>
  }

  return (
    <InlineCmsProvider client={supabase} config={inlineCmsConfig}>
      {children}
      <InlineCmsChrome />
    </InlineCmsProvider>
  )
}