// Browser mode: the launcher opens http://127.0.0.1:PORT/#token=SECRET.
// We keep the secret for this tab only (sessionStorage) and remove it from the address bar.

const KEY = 'leadsfinder.token'

/** Returns the token from a "#token=..." fragment, or null if the fragment is anything else (e.g. "#/leads"). */
export function extractToken(hash: string): string | null {
  const match = /^#token=([A-Za-z0-9_-]{16,128})$/.exec(hash)
  return match ? match[1] : null
}

/** Call once at startup, before the router reads the URL. */
export function captureTokenFromUrl(): void {
  const token = extractToken(window.location.hash)
  if (!token) return
  sessionStorage.setItem(KEY, token)
  // Replace the fragment by the home route so the secret does not stay visible or in the history.
  window.history.replaceState(null, '', window.location.pathname + '#/')
}

export const getStoredToken = (): string => sessionStorage.getItem(KEY) ?? ''
