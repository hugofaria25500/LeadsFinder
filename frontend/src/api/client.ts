// The ONE place that talks to the backend. Every feature calls apiFetch() instead of fetch().
import { getStoredToken } from './session'

export interface ApiConfig {
  baseUrl: string
  token: string
}

/** True when the UI is served by the backend itself (the installed app), not by the Vite dev server. */
export const isInstalledApp = () => !import.meta.env.DEV

export function getApiConfig(): ApiConfig {
  if (import.meta.env.DEV) {
    // Vite dev server: connection info comes from .env.local
    return {
      baseUrl: import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:47821',
      token: import.meta.env.VITE_API_TOKEN ?? '',
    }
  }
  // Installed app: the backend serves this page, so the API is on the same address.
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
  // Turn the bytes into a temporary link and click it, which makes the browser save the file.
  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Keep the blob alive for a while: revoking right away can cancel big downloads.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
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
