import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Button, Card, EmptyState, fieldClass } from '../../components/ui'
import { Icon } from '../../components/icons'
import { shortUrl } from '../crm/format'
import { deleteInspiration, listInspirations } from './api'
import { InspirationDialog } from './InspirationDialog'
import { filterInspirations, isSafeLink, type Inspiration } from './types'

/** Gallery of websites you like for one category, to take ideas from when building a lead's site. */
export function InspirationSection({ categoryId }: { categoryId: number }) {
  const queryClient = useQueryClient()
  const items = useQuery({ queryKey: ['inspirations', categoryId], queryFn: () => listInspirations(categoryId) })
  const [text, setText] = useState('')
  const [expanded, setExpanded] = useState<number | null>(null) // card whose notes are open
  const [editing, setEditing] = useState<Inspiration | 'new' | null>(null)

  const remove = useMutation({
    mutationFn: deleteInspiration,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inspirations'] }),
  })

  const all = items.data ?? []
  const shown = useMemo(() => filterInspirations(all, text), [all, text])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-500">Sites de que gostas, para teres ideias quando fores construir o de uma lead desta categoria.</p>
        <Button variant="primary" onClick={() => setEditing('new')}><Icon name="plus" /> Nova inspiração</Button>
      </div>

      {items.isLoading ? null : all.length === 0 ? (
        <EmptyState title="Ainda não guardaste nenhum site" text="Guarda o endereço, uma captura de ecrã e notas."
          action={<Button variant="primary" onClick={() => setEditing('new')}>Guardar o primeiro</Button>} />
      ) : (
        <>
          <Card className="mb-4 p-4">
            <input className={fieldClass} placeholder="Pesquisar por título ou notas…" value={text} onChange={(e) => setText(e.target.value)} />
          </Card>

          {shown.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">Nenhum resultado.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((i) => (
                // The whole card opens the edit form; the link, "Ver mais" and "Apagar" stop the click so they keep their own job.
                <Card key={i.id} role="button" tabIndex={0} aria-label={`Editar ${i.title}`}
                  onClick={() => setEditing(i)}
                  onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setEditing(i) } }}
                  className="flex cursor-pointer flex-col overflow-hidden transition hover:ring-indigo-400/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                  {i.image ? (
                    <img src={i.image} alt="" className="h-40 w-full object-cover object-top" />
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-slate-100 text-slate-400"><Icon name="globe" className="h-8 w-8" /></div>
                  )}
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <p className="font-medium text-slate-900">{i.title}</p>
                    {isSafeLink(i.url) ? (
                      <a href={i.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="truncate text-sm text-indigo-400 hover:underline">{shortUrl(i.url)}</a>
                    ) : <span className="truncate text-sm text-slate-500">{i.url}</span>}
                    {/* Notes stay hidden until "Ver mais" is clicked. */}
                    {i.notes && expanded === i.id && <p className="whitespace-pre-wrap text-sm text-slate-500">{i.notes}</p>}
                    <div className="mt-auto flex items-center justify-end gap-2 pt-2">
                      {i.notes && (
                        <button className="mr-auto text-xs text-indigo-400 hover:underline" onClick={(e) => { e.stopPropagation(); setExpanded(expanded === i.id ? null : i.id) }}>
                          {expanded === i.id ? 'Ver menos' : 'Ver mais informações'}
                        </button>
                      )}
                      <Button variant="danger" size="sm"
                        onClick={(e) => { e.stopPropagation(); if (window.confirm('Apagar esta inspiração?')) remove.mutate(i.id) }}><Icon name="trash" className="h-3.5 w-3.5" /> Apagar</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {editing && <InspirationDialog categoryId={categoryId} existing={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
