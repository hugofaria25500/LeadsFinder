// The ONE place that talks to the backend. Every feature calls apiFetch() instead of fetch().

/** Connection info. In Electron it is injected by the preload script; in browser dev it comes from .env. */
export interface ApiConfig {
  baseUrl: string
  token: string
}

// `window.leadsApi` only exists inside Electron (see desktop/preload).
declare global {
  interface Window {
    leadsApi?: ApiConfig
  }
}

export function getApiConfig(): ApiConfig {
  if (window.leadsApi) return window.leadsApi
  return {
    baseUrl: import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8765',
    token: import.meta.env.VITE_API_TOKEN ?? '',
  }
}

/** Error thrown for any non-2xx response, carrying the HTTP status. */
export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** Calls the backend with the secret token header and parses the JSON reply. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { baseUrl, token } = getApiConfig()
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Token': token,
      ...init.headers,
    },
  })
  if (!response.ok) {
    throw new ApiError(response.status, `Request failed (${response.status})`)
  }
  // 204 No Content has no body to parse.
  return (response.status === 204 ? undefined : await response.json()) as T
}
