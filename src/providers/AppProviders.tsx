import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { useState, type ReactNode } from 'react'

import { Toaster } from '@/components/ui/sonner'
import { AuthProvider } from '@/contexts/AuthContext'
import { InlineCmsChrome, InlineCmsProvider } from '@/lib/inline-cms'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
          },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light">
        <AuthProvider>
          {isSupabaseConfigured && supabase ? (
            <InlineCmsProvider
              client={supabase}
              config={{ storageBucket: 'site-media', loginPath: '/portal' }}
            >
              {children}
              <InlineCmsChrome />
            </InlineCmsProvider>
          ) : (
            children
          )}
          <Toaster richColors closeButton position="top-right" />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}