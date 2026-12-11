import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

/** Load `.env.local` / `.env` for `vercel dev` when Vercel does not inject API env vars. */
export function loadLocalEnvFiles() {
  if (process.env.VERCEL) return

  const root = process.cwd()
  for (const file of ['.env.local', '.env']) {
    const filePath = path.join(root, file)
    if (!existsSync(filePath)) continue
    parseEnvFile(readFileSync(filePath, 'utf8'))
  }
}

function parseEnvFile(contents: string) {
  for (const line of contents.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq <= 0) continue
    const key = trimmed.slice(0, eq).trim()
    if (!key || process.env[key] !== undefined) continue
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    process.env[key] = value
  }
}