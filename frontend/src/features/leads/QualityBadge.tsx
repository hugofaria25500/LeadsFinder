import { QUALITY_LABEL, WEBSITE_LABEL, type Lead, type SiteQuality } from './types'

/** Tailwind colours per verdict (red = worst site = best sales opportunity). */
export const QUALITY_BADGE: Record<SiteQuality, string> = {
  UNREACHABLE: 'bg-red-100 text-red-800',
  POOR: 'bg-orange-100 text-orange-800',
  FAIR: 'bg-yellow-100 text-yellow-800',
  GOOD: 'bg-green-100 text-green-800',
}

/** Small badge describing a lead's website situation, used in tables and cards. */
export function SiteBadge({ lead }: { lead: Lead }) {
  if (lead.siteQuality) {
    return <span className={`rounded px-2 py-0.5 text-xs font-medium ${QUALITY_BADGE[lead.siteQuality]}`}>{QUALITY_LABEL[lead.siteQuality]}</span>
  }
  // Not analyzed yet: fall back to what we know about the site's existence.
  const style = lead.websiteStatus === 'NOT_FOUND' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-600'
  return <span className={`rounded px-2 py-0.5 text-xs font-medium ${style}`}>{WEBSITE_LABEL[lead.websiteStatus]}</span>
}

/** Opportunity score 0-100: green = hot lead (>= 60), amber = decent (>= 35), grey = low. */
export function ScoreBadge({ score }: { score: number }) {
  const style = score >= 60 ? 'bg-green-100 text-green-800' : score >= 35 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
  return <span className={`rounded px-2 py-0.5 text-xs font-semibold ${style}`}>{score}</span>
}
