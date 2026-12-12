import type { InlineCmsTheme } from '@/lib/inline-cms/types'

/** Default look — matches S&K-style orange outlines and portal button. */
export const defaultInlineCmsTheme: InlineCmsTheme = {
  accentButton: 'bg-[#ea580c] hover:bg-[#c2410c]',
  outline:
    'border border-dashed border-[#f97316]/85 bg-[#fff7ed]/45 hover:bg-[#ffedd5]/55',
  chromeBar: 'bg-[#1e293b] text-white',
}