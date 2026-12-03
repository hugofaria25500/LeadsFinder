/** Mirrors Dtos.InspirationResponse. */
export interface Inspiration {
  id: number
  categoryId: number
  title: string
  url: string
  tags: string[]
  notes: string | null
  image: string | null // data URL or null
  createdAt: string
}

/** What the form sends (Dtos.InspirationRequest). Tags go as one comma separated text. */
export interface InspirationInput {
  title: string
  url: string
  tags: string
  notes: string
  image: string
}

/** Every tag used so far, most used first, so the page can offer them as filters. */
export function allTags(items: Inspiration[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const i of items) for (const t of i.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

/** Text search over title, address, tags and notes, plus an optional tag filter ('' = all). */
export function filterInspirations(items: Inspiration[], text: string, tag: string): Inspiration[] {
  const q = text.trim().toLowerCase()
  return items.filter((i) => {
    if (tag && !i.tags.includes(tag)) return false
    if (!q) return true
    return [i.title, i.url, i.tags.join(' '), i.notes ?? ''].some((v) => v.toLowerCase().includes(q))
  })
}

/** Only http(s) addresses may become links (never javascript:). */
export const isSafeLink = (url: string): boolean => /^https?:\/\//i.test(url)
