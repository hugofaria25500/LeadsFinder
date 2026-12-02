import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { inputClass } from '../../components/FormField'
import { analyzePending, listLeads, type LeadQuery } from './api'
import { ScoreBadge, SiteBadge } from './QualityBadge'
import { LEAD_STATUSES, STATUS_LABEL, type LeadStatus } from './types'

/** Table of leads with search, status filter, sortable headers and pagination. */
export function LeadsPage() {
  // All filter state lives in one object; changing it re-runs the query below automatically.
  const [query, setQuery] = useState<LeadQuery>({ q: '', status: '', page: 0, sort: 'opportunityScore', desc: true })
  const queryClient = useQueryClient()
  // Checks the websites of leads that were never analyzed (up to 20 at a time).
  const analyzeAll = useMutation({
    mutationFn: analyzePending,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] }),
  })
  const { data, isPending, isError } = useQuery({ queryKey: ['leads', query], queryFn: () => listLeads(query) })

  // Any filter change goes back to the first page.
  const update = (patch: Partial<LeadQuery>) => setQuery((q) => ({ ...q, page: 0, ...patch }))
  // Clicking a header sorts by it; clicking again flips the direction.
  const sortBy = (field: string) => update({ sort: field, desc: query.sort === field ? !query.desc : false })

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Leads</h2>
        <div className="flex gap-2">
        <button className="rounded border px-4 py-2 text-sm disabled:opacity-50" disabled={analyzeAll.isPending}
          onClick={() => analyzeAll.mutate()}>{analyzeAll.isPending ? 'Analyzing sites...' : 'Analyze pending sites'}</button>
        <Link to="/leads/new" className="rounded bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700">
          New lead
        </Link>
        </div>
      </div>

      <div className="mb-4 flex gap-3">
        <input
          className={`${inputClass} max-w-xs`}
          placeholder="Search name, city, category..."
          value={query.q}
          onChange={(e) => update({ q: e.target.value })}
        />
        <select
          className={`${inputClass} max-w-[10rem]`}
          value={query.status}
          onChange={(e) => update({ status: e.target.value as LeadStatus | '' })}
        >
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>

      {isPending && <p className="text-sm text-slate-500">Loading...</p>}
      {isError && <p className="text-sm text-red-600">Could not load leads.</p>}

      {data && (
        <>
          <table className="w-full overflow-hidden rounded border border-slate-200 bg-white text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="cursor-pointer p-3" onClick={() => sortBy('name')}>Name</th>
                <th className="cursor-pointer p-3" onClick={() => sortBy('opportunityScore')}>Score</th>
                <th className="cursor-pointer p-3" onClick={() => sortBy('city')}>City</th>
                <th className="p-3">Website</th>
                <th className="cursor-pointer p-3" onClick={() => sortBy('status')}>Status</th>
                <th className="cursor-pointer p-3" onClick={() => sortBy('nextFollowUp')}>Follow-up</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((lead) => (
                <tr key={lead.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="p-3 font-medium">
                    <Link to={`/leads/${lead.id}`} className="hover:underline">{lead.name}</Link>
                  </td>
                  <td className="p-3"><ScoreBadge score={lead.opportunityScore} /></td>
                  <td className="p-3">{lead.city ?? '-'}</td>
                  <td className="p-3"><SiteBadge lead={lead} /></td>
                  <td className="p-3">{STATUS_LABEL[lead.status]}</td>
                  <td className="p-3">{lead.nextFollowUp ?? '-'}</td>
                </tr>
              ))}
              {data.items.length === 0 && (
                <tr><td colSpan={6} className="p-6 text-center text-slate-500">No leads yet.</td></tr>
              )}
            </tbody>
          </table>

          <div className="mt-3 flex items-center gap-3 text-sm">
            <button className="rounded border px-3 py-1 disabled:opacity-40" disabled={query.page === 0}
              onClick={() => setQuery((q) => ({ ...q, page: q.page - 1 }))}>Previous</button>
            <span>Page {query.page + 1} of {totalPages} ({data.total} leads)</span>
            <button className="rounded border px-3 py-1 disabled:opacity-40" disabled={query.page + 1 >= totalPages}
              onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}>Next</button>
          </div>
        </>
      )}
    </section>
  )
}
