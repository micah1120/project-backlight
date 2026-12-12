import { defaultInlineCmsTheme } from './theme'
import type { InlineCmsConfig, ResolvedInlineCmsConfig } from './types'

export function resolveInlineCmsConfig(
  config: InlineCmsConfig,
): ResolvedInlineCmsConfig {
  return {
    ...config,
    loginPath: config.loginPath ?? '/portal',
    theme: { ...defaultInlineCmsTheme, ...config.theme },
  }
}