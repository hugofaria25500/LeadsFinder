import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Field, Modal, fieldClass } from '../../components/ui'
import { ROUTES } from '../../routes'
import { saveCategory } from './api'
import { COLOR_NAMES, COLOR_STYLE, type Category, type ColorName } from './types'

/** Create a category (existing = undefined) or rename/recolour one. */
export function CategoryDialog({ existing, onClose }: { existing?: Category; onClose: () => void }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [name, setName] = useState(existing?.name ?? '')
  const [color, setColor] = useState<ColorName>(existing?.color ?? 'indigo')

  const save = useMutation({
    mutationFn: () => saveCategory(existing?.id ?? null, { name: name.trim(), color }),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      onClose()
      if (!existing) navigate(ROUTES.category(saved.id)) // jump straight into the new category
    },
  })

  return (
    <Modal title={existing ? 'Editar categoria' : 'Nova categoria'} onClose={onClose}>
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (name.trim()) save.mutate() }}>
        <Field label="Nome">
          <input autoFocus className={fieldClass} placeholder="Ex: Clínicas dentárias" maxLength={60}
            value={name} onChange={(e) => setName(e.target.value)} />
        </Field>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Cor</span>
          <div className="flex gap-2">
            {COLOR_NAMES.map((c) => (
              <button key={c} type="button" aria-label={c} onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full ${COLOR_STYLE[c].dot} ${color === c ? 'ring-2 ring-slate-900 ring-offset-2 ring-offset-surface' : ''}`} />
            ))}
          </div>
        </div>

        {save.isError && <p className="text-sm text-rose-600">Não foi possível guardar. O nome já existe?</p>}

        <div className="flex justify-end gap-2">
          <Button type="button" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={!name.trim() || save.isPending}>Guardar</Button>
        </div>
      </form>
    </Modal>
  )
}
