import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Button, Card, EmptyState, fieldClass } from '../../components/ui'
import { Icon } from '../../components/icons'
import { shortUrl } from '../crm/format'
import { deleteInspiration, listInspirations } from './api'
import { InspirationDialog } from './InspirationDialog'
import { allTags, filterInspirations, isSafeLink, type Inspiration } from './types'

/** Gallery of websites you like for one category, to take ideas from when building a lead's site. */
export function InspirationSection({ categoryId }: { categoryId: number }) {
  const queryClient = useQueryClient()
  const items = useQuery({ queryKey: ['inspirations', categoryId], queryFn: () => listInspirations(categoryId) })
  const [text, setText] = useState('')
  const [tag, setTag] = useState('')
  const [editing, setEditing] = useState<Inspiration | 'new' | null>(null)

  const remove = useMutation({
    mutationFn: deleteInspiration,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inspirations'] }),
  })

  const all = items.data ?? []
  const tags = useMemo(() => allTags(all), [all])
  const shown = useMemo(() => filterInspirations(all, text, tag), [all, text, tag])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-500">Sites de que gostas, para teres ideias quando fores construir o de uma lead desta categoria.</p>
        <Button variant="primary" onClick={() => setEditing('new')}><Icon name="plus" /> Nova inspiração</Button>
      </div>

      {items.isLoading ? null : all.length === 0 ? (
        <EmptyState title="Ainda não guardaste nenhum site" text="Guarda o endereço, uma captura de ecrã e etiquetas (ex.: restaurante, minimalista)."
          action={<Button variant="primary" onClick={() => setEditing('new')}>Guardar o primeiro</Button>} />
      ) : (
        <>
          <Card className="mb-4 p-4">
            <input className={fieldClass} placeholder="Pesquisar por título, etiqueta ou notas…" value={text} onChange={(e) => setText(e.target.value)} />
            {tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {[{ tag: '', count: all.length }, ...tags].map((t) => (
                  <button key={t.tag} onClick={() => setTag(t.tag === tag ? '' : t.tag)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition ${
                      tag === t.tag ? 'bg-indigo-50 text-indigo-700 ring-indigo-500/30' : 'text-slate-600 ring-slate-300 hover:bg-slate-100'}`}>
                    {t.tag || 'Todas'} <span className="text-slate-400">{t.count}</span>
                  </button>
                ))}
              </div>
            )}
          </Card>

          {shown.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">Nenhum resultado.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((i) => (
                <Card key={i.id} className="flex flex-col overflow-hidden">
                  {i.image ? (
                    <img src={i.image} alt="" className="h-40 w-full object-cover object-top" />
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-slate-100 text-slate-400"><Icon name="globe" className="h-8 w-8" /></div>
                  )}
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <p className="font-medium text-slate-900">{i.title}</p>
                    {isSafeLink(i.url) ? (
                      <a href={i.url} target="_blank" rel="noopener noreferrer" className="truncate text-sm text-indigo-400 hover:underline">{shortUrl(i.url)}</a>
                    ) : <span className="truncate text-sm text-slate-500">{i.url}</span>}
                    {i.notes && <p className="line-clamp-3 text-sm text-slate-500">{i.notes}</p>}
                    <div className="flex flex-wrap gap-1.5">
                      {i.tags.map((t) => (
                        <button key={t} onClick={() => setTag(t)} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 hover:text-slate-900">{t}</button>
                      ))}
                    </div>
                    <div className="mt-auto flex justify-end gap-2 pt-2">
                      <Button variant="edit" size="sm" onClick={() => setEditing(i)}><Icon name="edit" className="h-3.5 w-3.5" /> Editar</Button>
                      <Button variant="danger" size="sm"
                        onClick={() => window.confirm('Apagar esta inspiração?') && remove.mutate(i.id)}><Icon name="trash" className="h-3.5 w-3.5" /> Apagar</Button>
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
