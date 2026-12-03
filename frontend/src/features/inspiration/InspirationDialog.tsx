import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type ClipboardEvent } from 'react'
import { Icon } from '../../components/icons'
import { Button, Field, Modal, fieldClass } from '../../components/ui'
import { saveInspiration } from './api'
import { shrinkImage } from './image'
import type { Inspiration } from './types'

/** Add (existing = undefined) or edit a saved website. The preview picture can be pasted (Ctrl+V) or chosen. */
export function InspirationDialog({ categoryId, existing, onClose }: { categoryId: number; existing?: Inspiration; onClose: () => void }) {
  const queryClient = useQueryClient()
  const fileInput = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState(existing?.title ?? '')
  const [url, setUrl] = useState(existing?.url ?? '')
  const [tags, setTags] = useState(existing?.tags.join(', ') ?? '')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [image, setImage] = useState(existing?.image ?? '')
  const [imageError, setImageError] = useState('')

  // Accept the address with or without "https://" (people paste "example.com").
  const fullUrl = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`
  const valid = title.trim() !== '' && url.trim() !== ''

  const save = useMutation({
    mutationFn: () => saveInspiration(existing?.id ?? null, { categoryId, title: title.trim(), url: fullUrl, tags, notes, image }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['inspirations'] }); onClose() },
  })

  const takeImage = async (file: Blob | null | undefined) => {
    if (!file) return
    try { setImage(await shrinkImage(file)); setImageError('') } catch { setImageError('Esse ficheiro não é uma imagem.') }
  }

  // Ctrl+V anywhere in the dialog: use the first image on the clipboard.
  const onPaste = (e: ClipboardEvent) => {
    const file = [...e.clipboardData.files].find((f) => f.type.startsWith('image/'))
    if (file) { e.preventDefault(); void takeImage(file) }
  }

  return (
    <Modal title={existing ? 'Editar inspiração' : 'Nova inspiração'} onClose={onClose}>
      <form className="space-y-4" onPaste={onPaste} onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate() }}>
        <Field label="Título" required>
          <input autoFocus className={fieldClass} maxLength={120} placeholder="Ex: Padaria com hero em vídeo"
            value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Endereço" required>
          <input className={fieldClass} maxLength={500} placeholder="exemplo.com" value={url} onChange={(e) => setUrl(e.target.value)} />
        </Field>
        <Field label="Etiquetas">
          <input className={fieldClass} maxLength={200} placeholder="restaurante, minimalista, escuro"
            value={tags} onChange={(e) => setTags(e.target.value)} />
        </Field>
        <Field label="Notas">
          <textarea className={fieldClass} rows={3} maxLength={1000} placeholder="O que gostas neste site?"
            value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Imagem</span>
          {image ? (
            <div className="relative">
              <img src={image} alt="" className="max-h-44 w-full rounded-lg object-cover object-top ring-1 ring-white/10" />
              <Button type="button" variant="danger" size="sm" className="absolute right-2 top-2" onClick={() => setImage('')}>
                <Icon name="trash" className="h-3.5 w-3.5" /> Remover
              </Button>
            </div>
          ) : (
            <button type="button" onClick={() => fileInput.current?.click()}
              className="w-full rounded-lg border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500 transition hover:bg-slate-100">
              Cola uma captura de ecrã (Ctrl+V) ou clica para escolher um ficheiro
            </button>
          )}
          <input ref={fileInput} type="file" accept="image/*" className="hidden"
            onChange={(e) => { void takeImage(e.target.files?.[0]); e.target.value = '' }} />
          {imageError && <p className="mt-1 text-sm text-rose-600">{imageError}</p>}
        </div>

        {save.isError && <p className="text-sm text-rose-600">Não foi possível guardar. Confirma o endereço.</p>}

        <div className="flex justify-end gap-2">
          <Button type="button" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={!valid || save.isPending}>Guardar</Button>
        </div>
      </form>
    </Modal>
  )
}
