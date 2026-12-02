import { apiFetch } from '../../api/client'

export interface NicheInfo {
  id: string
  label: string
}
export interface Place {
  label: string
  latitude: number
  longitude: number
}
export interface SearchResult {
  found: number
  added: number
  skipped: number
}
export interface SearchParams {
  niche: string
  latitude: number
  longitude: number
  radiusKm: number
  provider: string // 'osm' or 'google'
}

export const listNiches = () => apiFetch<NicheInfo[]>('/api/search/niches')

/** Place name -> candidate coordinates (OpenStreetMap Nominatim, through our backend). */
export const geocode = (q: string) => apiFetch<Place[]>(`/api/geocode?q=${encodeURIComponent(q)}`)

/** Searches the provider and saves new businesses as leads. */
export const runSearch = (params: SearchParams) =>
  apiFetch<SearchResult>('/api/search', { method: 'POST', body: JSON.stringify(params) })
