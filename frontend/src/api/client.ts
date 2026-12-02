// The ONE place that talks to the backend. Every feature calls apiFetch() instead of fetch().
import { getStoredToken } from './session'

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

/** True when the UI is served by the backend itself (installed "browser mode"), not by Electron or Vite. */
export const isBrowserMode = () => !window.leadsApi && !import.meta.env.DEV

export function getApiConfig(): ApiConfig {
  if (window.leadsApi) return window.leadsApi // Electron
  if (import.meta.env.DEV) {
    // Vite dev server: connection info comes from .env.local
    return {
      baseUrl: import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8765',
      token: import.meta.env.VITE_API_TOKEN ?? '',
    }
  }
  // Browser mode: the backend serves this page, so the API is on the same address.
  return { baseUrl: window.location.origin, token: getStoredToken() }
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

/** Downloads a file from the API (needs the token header, so a plain <a href> cannot be used). */
export async function downloadFile(path: string, filename: string): Promise<void> {
  const { baseUrl, token } = getApiConfig()
  const response = await fetch(`${baseUrl}${path}`, { headers: { 'X-Api-Token': token } })
  if (!response.ok) throw new ApiError(response.status, `Download failed (${response.status})`)
  // Turn the bytes into a temporary link and click it, which makes the app save the file.
  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/** Uploads one file as multipart form data (the browser sets the Content-Type with its boundary). */
export async function uploadFile<T>(path: string, file: File): Promise<T> {
  const { baseUrl, token } = getApiConfig()
  const form = new FormData()
  form.append('file', file)
  const response = await fetch(`${baseUrl}${path}`, { method: 'POST', headers: { 'X-Api-Token': token }, body: form })
  if (!response.ok) throw new ApiError(response.status, `Upload failed (${response.status})`)
  return (await response.json()) as T
}
