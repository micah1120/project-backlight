import { defaultInlineCmsTheme } from '@/lib/inline-cms/theme'
import type { InlineCmsConfig, ResolvedInlineCmsConfig } from '@/lib/inline-cms/types'

export function resolveInlineCmsConfig(
  config: InlineCmsConfig,
): ResolvedInlineCmsConfig {
  return {
    ...config,
    loginPath: config.loginPath ?? '/portal',
    theme: { ...defaultInlineCmsTheme, ...config.theme },
  }
}