const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** "2026-12" -> "dez". */
export const monthLabel = (month: string): string => MONTHS[Number(month.split('-')[1]) - 1] ?? month

/** 33.333 -> "33%"; null (nothing to divide yet) -> an en dash. */
export const percent = (value: number | null): string => (value == null ? '–' : `${Math.round(value)}%`)

/** 6.5 -> "6,5/10" (Portuguese decimal comma); null -> an en dash. */
export const average = (value: number | null): string => (value == null ? '–' : `${value.toFixed(1).replace('.', ',')}/10`)

/** Width of a bar in percent: the biggest value fills the bar; always visible when the value is above zero. */
export const barPercent = (value: number, max: number): number => (max <= 0 || value <= 0 ? 0 : Math.max(4, (value / max) * 100))
