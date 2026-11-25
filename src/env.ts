import { z } from 'zod'

const envSchema = z
  .object({
    appName: z.string().min(1),
    supabaseUrl: z.string().url().optional(),
    supabaseAnonKey: z.string().min(1).optional(),
  })
  .refine(
    (data) => {
      const hasUrl = Boolean(data.supabaseUrl)
      const hasKey = Boolean(data.supabaseAnonKey)
      return hasUrl === hasKey
    },
    {
      message:
        'Set both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, or neither.',
    },
  )

const parsed = envSchema.safeParse({
  appName: import.meta.env.VITE_APP_NAME?.trim() || 'Starter',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL?.trim() || undefined,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || undefined,
})

if (!parsed.success) {
  const message = parsed.error.issues.map((i) => i.message).join(' ')
  throw new Error(`Invalid environment: ${message}`)
}

export const env = parsed.data

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabaseAnonKey,
)