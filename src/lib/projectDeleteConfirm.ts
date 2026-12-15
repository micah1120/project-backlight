/** Normalized PB id (hyphen between PB and code). */
export function normalizeProjectIdForConfirm(projectId: string) {
  return projectId
    .trim()
    .toUpperCase()
    .replace(/[—–]/g, '-')
    .replace(/\s+/g, '')
}

/** Phrase you must type to confirm project deletion. */
export function projectDeleteConfirmPhrase(projectId: string) {
  return `DELETE-${normalizeProjectIdForConfirm(projectId)}`
}

export function matchesProjectDeleteConfirm(
  typed: string,
  projectId: string,
) {
  const expected = projectDeleteConfirmPhrase(projectId)
  const normalized = typed.trim().toUpperCase().replace(/[—–]/g, '-')
  return normalized === expected
}