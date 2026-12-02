import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { apiFetch } from '../../api/client'
import { ScoreBadge } from '../leads/QualityBadge'
import { LEAD_STATUSES, STATUS_LABEL, type Lead, type LeadStatus } from '../leads/types'

interface Dashboard {
  total: number
  byStatus: Record<LeadStatus, number>
  sitesToAnalyze: number
  topOpportunities: Lead[]
  followUpsDue: Lead[]
}

/** Home screen: where the pipeline stands, the best leads to call, and follow-ups due. */
export function DashboardPage() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => apiFetch<Dashboard>('/api/dashboard'),
  })

  if (isPending) return <p className="text-sm text-slate-500">Loading...</p>
  if (isError) return <p className="text-sm text-red-600">Could not reach the backend.</p>

  return (
    <section className="space-y-8">
      <h2 className="text-2xl font-semibold">Dashboard</h2>

      {data.total === 0 && (
        <p className="rounded bg-slate-100 p-4 text-sm">
          No leads yet. <Link to="/search" className="underline">Find leads near you</Link> to get started.
        </p>
      )}

      {/* One tile per pipeline stage */}
      <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
        {LEAD_STATUSES.map((s) => (
          <div key={s} className="rounded border border-slate-200 bg-white p-3 text-center">
            <p className="text-2xl font-semibold">{data.byStatus[s]}</p>
            <p className="text-xs text-slate-500">{STATUS_LABEL[s]}</p>
          </div>
        ))}
      </div>

      {data.sitesToAnalyze > 0 && (
        <p className="text-sm text-slate-600">
          {data.sitesToAnalyze} websites have not been analyzed yet. <Link to="/leads" className="underline">Analyze them</Link>
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <LeadList title="Top opportunities" leads={data.topOpportunities} empty="Nothing yet." />
        <LeadList title="Follow-ups due" leads={data.followUpsDue} empty="No follow-ups due." showDate />
      </div>
    </section>
  )
}

/** Small reusable list of leads with their score; each row links to the lead. */
function LeadList({ title, leads, empty, showDate }: { title: string; leads: Lead[]; empty: string; showDate?: boolean }) {
  return (
    <div>
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      <ul className="divide-y divide-slate-100 rounded border border-slate-200 bg-white text-sm">
        {leads.map((l) => (
          <li key={l.id} className="flex items-center justify-between p-3">
            <Link to={`/leads/${l.id}`} className="font-medium hover:underline">{l.name}</Link>
            {showDate ? <span className="text-xs text-amber-700">{l.nextFollowUp}</span> : <ScoreBadge score={l.opportunityScore} />}
          </li>
        ))}
        {leads.length === 0 && <li className="p-3 text-slate-500">{empty}</li>}
      </ul>
    </div>
  )
}
