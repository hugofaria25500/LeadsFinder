import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { inputClass } from '../../components/FormField'
import { addNote, deleteNote, listHistory, listNotes } from './api'
import { STATUS_LABEL } from './types'

const formatDate = (iso: string) => new Date(iso).toLocaleString()

/** Notes (add/delete) and the pipeline history of one lead. */
export function LeadActivity({ leadId }: { leadId: number }) {
  const queryClient = useQueryClient()
  const [text, setText] = useState('')

  const notes = useQuery({ queryKey: ['notes', leadId], queryFn: () => listNotes(leadId) })
  const history = useQuery({ queryKey: ['history', leadId], queryFn: () => listHistory(leadId) })

  // After changing notes, refetch the list.
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notes', leadId] })
  const add = useMutation({
    mutationFn: () => addNote(leadId, text),
    onSuccess: () => { setText(''); refresh() },
  })
  const remove = useMutation({ mutationFn: (noteId: number) => deleteNote(leadId, noteId), onSuccess: refresh })

  return (
    <div className="mt-10 space-y-8">
      <div>
        <h3 className="mb-2 text-lg font-semibold">Notes</h3>
        <div className="mb-3 flex gap-2">
          <input className={inputClass} placeholder="Add a note..." value={text} maxLength={2000}
            onChange={(e) => setText(e.target.value)} />
          <button className="rounded bg-slate-900 px-4 text-sm text-white disabled:opacity-50"
            disabled={!text.trim() || add.isPending} onClick={() => add.mutate()}>Add</button>
        </div>
        <ul className="space-y-2">
          {notes.data?.map((n) => (
            <li key={n.id} className="rounded border border-slate-200 bg-white p-3 text-sm">
              {/* Rendered as plain text: React escapes it, so notes can never inject HTML. */}
              <p className="whitespace-pre-wrap">{n.content}</p>
              <p className="mt-1 flex justify-between text-xs text-slate-500">
                {formatDate(n.createdAt)}
                <button className="text-red-600 hover:underline" onClick={() => remove.mutate(n.id)}>Delete</button>
              </p>
            </li>
          ))}
          {notes.data?.length === 0 && <li className="text-sm text-slate-500">No notes yet.</li>}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 text-lg font-semibold">History</h3>
        <ul className="space-y-1 text-sm">
          {history.data?.map((c, i) => (
            <li key={i} className="text-slate-700">
              {c.from ? `${STATUS_LABEL[c.from]} → ${STATUS_LABEL[c.to]}` : `Created as ${STATUS_LABEL[c.to]}`}
              <span className="ml-2 text-xs text-slate-500">{formatDate(c.changedAt)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
