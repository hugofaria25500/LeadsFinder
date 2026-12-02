// Types mirroring the backend DTOs, plus the labels and colours the UI uses for them.

export const STATUSES = ['NEW', 'CONTACTED', 'MEETING', 'PROPOSAL', 'WON', 'LOST'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_LABEL: Record<Status, string> = {
  NEW: 'Novo',
  CONTACTED: 'Contactado',
  MEETING: 'Reunião',
  PROPOSAL: 'Proposta',
  WON: 'Ganho',
  LOST: 'Perdido',
}

// Full class names (not built dynamically) so Tailwind can see and generate them.
export const STATUS_STYLE: Record<Status, string> = {
  NEW: 'bg-slate-100 text-slate-700',
  CONTACTED: 'bg-blue-50 text-blue-700',
  MEETING: 'bg-violet-50 text-violet-700',
  PROPOSAL: 'bg-amber-50 text-amber-700',
  WON: 'bg-emerald-50 text-emerald-700',
  LOST: 'bg-rose-50 text-rose-700',
}

export const COLOR_NAMES = ['indigo', 'blue', 'teal', 'emerald', 'amber', 'rose', 'violet', 'slate'] as const
export type ColorName = (typeof COLOR_NAMES)[number]

export const COLOR_STYLE: Record<ColorName, { dot: string; soft: string }> = {
  indigo: { dot: 'bg-indigo-500', soft: 'bg-indigo-50 text-indigo-700' },
  blue: { dot: 'bg-blue-500', soft: 'bg-blue-50 text-blue-700' },
  teal: { dot: 'bg-teal-500', soft: 'bg-teal-50 text-teal-700' },
  emerald: { dot: 'bg-emerald-500', soft: 'bg-emerald-50 text-emerald-700' },
  amber: { dot: 'bg-amber-500', soft: 'bg-amber-50 text-amber-700' },
  rose: { dot: 'bg-rose-500', soft: 'bg-rose-50 text-rose-700' },
  violet: { dot: 'bg-violet-500', soft: 'bg-violet-50 text-violet-700' },
  slate: { dot: 'bg-slate-500', soft: 'bg-slate-100 text-slate-700' },
}

export interface Category {
  id: number
  name: string
  color: ColorName
  companyCount: number
  openCount: number
}

export interface Company {
  id: number
  categoryId: number
  name: string
  contactName: string | null
  phone: string | null
  email: string | null
  website: string | null
  opportunity: string | null
  value: number | null
  status: Status
  nextFollowUp: string | null
  createdAt: string
  updatedAt: string
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  size: number
}

export interface Note {
  id: number
  content: string
  automatic: boolean
  createdAt: string
}

export interface DueItem {
  id: number
  name: string
  categoryId: number
  categoryName: string
  status: Status
  nextFollowUp: string
}

export interface Dashboard {
  totalCompanies: number
  openCompanies: number
  openValue: number
  wonValue: number
  byStatus: Record<Status, number>
  followUpsDue: DueItem[]
}
