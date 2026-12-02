import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { changeLeadStatus, listLeads } from './api'
import { LEAD_STATUSES, STATUS_LABEL, type LeadStatus } from './types'

/** Kanban board: one column per pipeline stage; drag a card to another column to move the lead. */
export function KanbanPage() {
  const queryClient = useQueryClient()
  const [dragging, setDragging] = useState<number | null>(null) // id of the card being dragged

  // One query per column (the backend caps a page at 100 cards, enough for a column).
  const columns = useQueries({
    queries: LEAD_STATUSES.map((status) => ({
      queryKey: ['leads', 'board', status],
      queryFn: () => listLeads({ q: '', status, page: 0, sort: 'updatedAt', desc: true, size: 100 }),
    })),
  })

  const move = useMutation({
    mutationFn: ({ id, status }: { id: number; status: LeadStatus }) => changeLeadStatus(id, status),
    // Refresh every list so the card appears in its new column.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] }),
  })

  return (
    <section>
      <h2 className="mb-4 text-2xl font-semibold">Pipeline</h2>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {LEAD_STATUSES.map((status, i) => {
          const data = columns[i].data
          return (
            <div key={status} className="w-60 shrink-0 rounded bg-slate-100 p-2"
              onDragOver={(e) => e.preventDefault()} // required to allow dropping
              onDrop={() => { if (dragging !== null) move.mutate({ id: dragging, status }); setDragging(null) }}>
              <h3 className="mb-2 px-1 text-sm font-semibold">
                {STATUS_LABEL[status]} <span className="font-normal text-slate-500">({data?.total ?? 0})</span>
              </h3>
              <div className="min-h-24 space-y-2">
                {data?.items.map((lead) => (
                  <div key={lead.id} draggable onDragStart={() => setDragging(lead.id)}
                    className="cursor-grab rounded border border-slate-200 bg-white p-2 text-sm shadow-sm">
                    <Link to={`/leads/${lead.id}`} className="font-medium hover:underline">{lead.name}</Link>
                    <p className="text-xs text-slate-500">{lead.city ?? ''}</p>
                    {lead.nextFollowUp && <p className="text-xs text-amber-700">Follow-up: {lead.nextFollowUp}</p>}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
