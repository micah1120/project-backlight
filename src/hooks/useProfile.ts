import { useQuery } from '@tanstack/react-query'

import { useAuth } from '@/contexts/AuthContext'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export function useProfile() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['profile', user?.id],
    enabled: Boolean(user && isSupabaseConfigured && supabase),
    queryFn: async () => {
      const { data, error } = await supabase!.auth.getUser()
      if (error) throw error
      return data.user
    },
  })
}