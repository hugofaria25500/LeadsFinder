import { useMutation, useQueryClient } from '@tanstack/react-query'
import { analyzeLead } from './api'
import { QUALITY_BADGE } from './QualityBadge'
import { QUALITY_LABEL, type Lead } from './types'

/** Shows the website verdict of a lead, the reasons behind it, and a button to (re)run the analysis. */
export function SiteAnalysisPanel({ lead }: { lead: Lead }) {
  const queryClient = useQueryClient()
  const analyze = useMutation({
    mutationFn: () => analyzeLead(lead.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lead', lead.id] })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
  })

  return (
    <div className="mt-8 rounded border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Website analysis</h3>
        <button className="rounded border px-3 py-1 text-sm disabled:opacity-50"
          disabled={!lead.website || analyze.isPending} onClick={() => analyze.mutate()}>
          {analyze.isPending ? 'Analyzing...' : lead.siteCheckedAt ? 'Analyze again' : 'Analyze'}
        </button>
      </div>

      {!lead.website && <p className="mt-2 text-sm text-slate-500">Add a website address to this lead to analyze it.</p>}
      {analyze.isError && <p className="mt-2 text-sm text-red-600">Analysis failed.</p>}

      {lead.siteQuality && (
        <div className="mt-3">
          <p className="text-sm">
            <span className={`rounded px-2 py-0.5 text-xs font-medium ${QUALITY_BADGE[lead.siteQuality]}`}>
              {QUALITY_LABEL[lead.siteQuality]}
            </span>
            <span className="ml-2">Score {lead.siteScore}/100</span>
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {/* Reasons come from our own backend but are still rendered as plain text. */}
            {lead.siteReasons.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      )}
    </div>
  )
}
