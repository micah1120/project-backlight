import { InlineCmsChrome, InlineCmsProvider } from '../src/inline-cms'
import { supabase } from './lib/supabase'

export function AppWithClientCms({ children }: { children: React.ReactNode }) {
  if (!supabase) return children
  return (
    <InlineCmsProvider client={supabase} config={{ storageBucket: 'site-media' }}>
      {children}
      <InlineCmsChrome />
    </InlineCmsProvider>
  )
}
