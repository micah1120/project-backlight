const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Public project key. Assigned once when a client record is created. */
export function createClientProjectId() {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  let body = ''
  for (const byte of bytes) {
    body += ALPHABET[byte % ALPHABET.length]
  }
  return `PB-${body}`
}

export function normalizeClientProjectId(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, '')
}
