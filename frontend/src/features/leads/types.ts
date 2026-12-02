// Types mirroring the backend DTOs (LeadResponse / LeadRequest) and the label text for enums.

export const LEAD_STATUSES = ['NEW', 'CONTACTED', 'MEETING', 'PROPOSAL', 'WON', 'LOST'] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export type WebsiteStatus = 'UNKNOWN' | 'NOT_FOUND' | 'HAS_SITE'
export type SiteQuality = 'UNREACHABLE' | 'POOR' | 'FAIR' | 'GOOD'

export interface Lead {
  id: number
  name: string
  category: string | null
  address: string | null
  city: string | null
  phone: string | null
  email: string | null
  website: string | null
  websiteStatus: WebsiteStatus
  latitude: number | null
  longitude: number | null
  source: 'MANUAL' | 'OSM' | 'GOOGLE'
  status: LeadStatus
  nextFollowUp: string | null
  siteScore: number | null
  siteQuality: SiteQuality | null
  siteReasons: string[]
  siteCheckedAt: string | null
  opportunityScore: number
  createdAt: string
  updatedAt: string
}

/** Shape of every paginated list returned by the backend. */
export interface Page<T> {
  items: T[]
  total: number
  page: number
  size: number
}

export const STATUS_LABEL: Record<LeadStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  MEETING: 'Meeting',
  PROPOSAL: 'Proposal',
  WON: 'Won',
  LOST: 'Lost',
}

export const WEBSITE_LABEL: Record<WebsiteStatus, string> = {
  UNKNOWN: 'Not checked',
  NOT_FOUND: 'No site found',
  HAS_SITE: 'Has site',
}

export interface Note {
  id: number
  content: string
  createdAt: string
}

export interface StatusChange {
  from: LeadStatus | null
  to: LeadStatus
  changedAt: string
}

export const QUALITY_LABEL: Record<SiteQuality, string> = {
  UNREACHABLE: 'Unreachable',
  POOR: 'Outdated',
  FAIR: 'Fair',
  GOOD: 'Good',
}
