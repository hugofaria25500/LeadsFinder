/** Mirrors Dtos.InspirationResponse. */
export interface Inspiration {
  id: number
  categoryId: number
  title: string
  url: string
  notes: string | null
  image: string | null // data URL or null
  createdAt: string
}

/** What the form sends (Dtos.InspirationRequest). */
export interface InspirationInput {
  title: string
  url: string
  notes: string
  image: string
}

/** Text search over title, address and notes. */
export function filterInspirations(items: Inspiration[], text: string): Inspiration[] {
  const q = text.trim().toLowerCase()
  return items.filter((i) => {
    if (!q) return true
    return [i.title, i.url, i.notes ?? ''].some((v) => v.toLowerCase().includes(q))
  })
}

/** Only http(s) addresses may become links (never javascript:). */
export const isSafeLink = (url: string): boolean => /^https?:\/\//i.test(url)
