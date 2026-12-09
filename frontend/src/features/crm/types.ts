// Types mirroring the backend DTOs, plus the labels and colours the UI uses for them.

// The sales process, in the order a lead normally moves through it.
export const STATUSES = ['NEW', 'CONTACT_ATTEMPT', 'DECISION_MAKER', 'PREPARING_PROPOSAL', 'PROPOSAL_SENT', 'FOLLOW_UP', 'NEGOTIATION', 'WON', 'LOST'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_LABEL: Record<Status, string> = {
  NEW: 'Novo',
  CONTACT_ATTEMPT: 'Tentativa de contacto',
  DECISION_MAKER: 'Decisor contactado',
  PREPARING_PROPOSAL: 'A preparar proposta',
  PROPOSAL_SENT: 'Proposta enviada',
  FOLLOW_UP: 'Em seguimento',
  NEGOTIATION: 'Em negociação',
  WON: 'Ganho',
  LOST: 'Perdido',
}

// One line that says exactly when to use each status (shown under the status field).
export const STATUS_HINT: Record<Status, string> = {
  NEW: 'Ainda não contactado.',
  CONTACT_ATTEMPT: 'Ligaste ou escreveste, sem chegar ao decisor.',
  DECISION_MAKER: 'Falaste com quem decide.',
  PREPARING_PROPOSAL: 'Aceitaram ver; estás a fazer o site ou a proposta.',
  PROPOSAL_SENT: 'Link e valores enviados.',
  FOLLOW_UP: 'Viram a proposta; estás à espera de resposta.',
  NEGOTIATION: 'Dúvidas, preço, ajustes.',
  WON: 'Aceitou (a seguir: contrato, onboarding).',
  LOST: 'Não vai avançar.',
}

// Full class names (not built dynamically) so Tailwind can see and generate them.
// Badge = the same solid colour as the status dot (STATUS_DOT, defined below) with light text.
export const STATUS_STYLE: Record<Status, string> = {
  NEW: 'bg-slate-400 text-slate-50',
  CONTACT_ATTEMPT: 'bg-blue-400 text-slate-50',
  DECISION_MAKER: 'bg-sky-400 text-slate-50',
  PREPARING_PROPOSAL: 'bg-violet-400 text-slate-50',
  PROPOSAL_SENT: 'bg-amber-400 text-slate-50',
  FOLLOW_UP: 'bg-orange-400 text-slate-50',
  NEGOTIATION: 'bg-teal-400 text-slate-50',
  WON: 'bg-emerald-400 text-slate-50',
  LOST: 'bg-rose-400 text-slate-50',
}

// Solid colour of each status (dots and the pipeline bar on the home page).
export const STATUS_DOT: Record<Status, string> = {
  NEW: 'bg-slate-400',
  CONTACT_ATTEMPT: 'bg-blue-400',
  DECISION_MAKER: 'bg-sky-400',
  PREPARING_PROPOSAL: 'bg-violet-400',
  PROPOSAL_SENT: 'bg-amber-400',
  FOLLOW_UP: 'bg-orange-400',
  NEGOTIATION: 'bg-teal-400',
  WON: 'bg-emerald-400',
  LOST: 'bg-rose-400',
}

// The one thing you plan to do next with a lead (optional, independent from the status).
export const NEXT_ACTIONS = ['CALL', 'SEND_MESSAGE', 'REQUEST_INFO', 'PREPARE_PROPOSAL', 'SEND_PROPOSAL', 'PRESENT_PROPOSAL', 'FOLLOW_UP', 'CLOSE', 'AFTER_SALE', 'LATER'] as const
export type NextAction = (typeof NEXT_ACTIONS)[number]

export const NEXT_ACTION_LABEL: Record<NextAction, string> = {
  CALL: 'Ligar',
  SEND_MESSAGE: 'Enviar mensagem',
  REQUEST_INFO: 'Pedir informações',
  PREPARE_PROPOSAL: 'Preparar proposta',
  SEND_PROPOSAL: 'Enviar proposta',
  PRESENT_PROPOSAL: 'Apresentar proposta',
  FOLLOW_UP: 'Seguimento',
  CLOSE: 'Fechar',
  AFTER_SALE: 'Pós-venda',
  LATER: 'Voltar mais tarde',
}

export const NEXT_ACTION_HINT: Record<NextAction, string> = {
  CALL: 'Primeira chamada ou nova tentativa.',
  SEND_MESSAGE: 'WhatsApp ou email.',
  REQUEST_INFO: 'Logótipo, fotos, serviços, contacto do decisor.',
  PREPARE_PROPOSAL: 'Site ou ajustes.',
  SEND_PROPOSAL: 'Enviar o link e os valores.',
  PRESENT_PROPOSAL: 'Chamada, videochamada ou presencial.',
  FOLLOW_UP: 'Perguntar o que acharam, lembrete, dúvidas.',
  CLOSE: 'Contrato, pagamento, fatura, publicar o site.',
  AFTER_SALE: 'Testemunho, indicação, upgrade.',
  LATER: 'Escolhe a data no "Próximo contacto".',
}

/** Turns the automatic history line "Status: NEW → MEETING" into readable Portuguese. */
export function describeNote(content: string): string {
  const m = /^Status: (\w+) → (\w+)$/.exec(content)
  if (!m) return content
  const label = (s: string) => STATUS_LABEL[s as Status] ?? s
  return `Estado: ${label(m[1])} → ${label(m[2])}`
}

/**
 * One colour per potential value, 0 to 10: red (0) through orange and yellow to green (10).
 * Full class names on purpose: Tailwind only generates classes it can find as whole strings.
 * Dark red/orange get light text; the lighter colours get dark text (this app's slate scale is inverted).
 */
const POTENTIAL_COLOURS = [
  'bg-red-700 text-white', // 0
  'bg-red-500 text-white', // 1
  'bg-orange-600 text-white', // 2
  'bg-orange-500 text-slate-50', // 3
  'bg-amber-500 text-slate-50', // 4
  'bg-yellow-400 text-slate-50', // 5
  'bg-lime-400 text-slate-50', // 6
  'bg-lime-500 text-slate-50', // 7
  'bg-green-500 text-slate-50', // 8
  'bg-emerald-500 text-slate-50', // 9
  'bg-emerald-600 text-white', // 10
] as const

/** Colour of the potential badge, from the 11-step scale above (values outside 0-10 are clamped). */
export const potentialStyle = (n: number): string => POTENTIAL_COLOURS[Math.min(10, Math.max(0, Math.round(n)))]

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

const AVATAR_COLORS: ColorName[] = ['indigo', 'blue', 'teal', 'emerald', 'amber', 'rose', 'violet']

/** A stable colour for a company's avatar: the same name always gets the same colour, different names vary. */
export function avatarColor(name: string): ColorName {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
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
  location: string | null
  potential: number | null // your own rating 0-10, null = not rated
  saleValue: number | null // euros a WON lead was sold for, null = not reported
  notes: string | null
  leadDate: string // yyyy-mm-dd
  status: Status
  nextAction: NextAction | null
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
  byStatus: Record<Status, number>
  followUpsDue: DueItem[]
}
