import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Button, Field, Modal, fieldClass } from '../../components/ui'
import { parseEuros, todayIso } from '../crm/format'
import { RECURRENCE_LABEL, saveExpense, type Expense, type Recurrence, type Sale } from './api'

/** Add (existing = undefined) or edit a cost. `sales` fills the optional "belongs to" list. */
export function ExpenseDialog({ existing, sales, onClose }: { existing?: Expense; sales: Sale[]; onClose: () => void }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(existing?.name ?? '')
  const [amount, setAmount] = useState(existing ? String(existing.amount).replace('.', ',') : '')
  const [recurrence, setRecurrence] = useState<Recurrence>(existing?.recurrence ?? 'MONTHLY')
  const [startDate, setStartDate] = useState(existing?.startDate ?? todayIso())
  const [endDate, setEndDate] = useState(existing?.endDate ?? '')
  const [companyId, setCompanyId] = useState(existing?.companyId ? String(existing.companyId) : '')

  const euros = parseEuros(amount)
  const amountOk = euros != null && !Number.isNaN(euros) && euros > 0
  const valid = name.trim() !== '' && amountOk && startDate !== '' && (endDate === '' || endDate >= startDate)

  const save = useMutation({
    mutationFn: () => saveExpense(existing?.id ?? null, {
      name: name.trim(), amount: euros as number, startDate, recurrence,
      endDate: recurrence === 'ONCE' || endDate === '' ? null : endDate,
      companyId: companyId === '' ? null : Number(companyId),
    }),
    onSuccess: () => {
      for (const key of ['expenses', 'finance', 'sales']) queryClient.invalidateQueries({ queryKey: [key] })
      onClose()
    },
  })

  return (
    <Modal title={existing ? 'Editar custo' : 'Novo custo'} onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate() }}>
        <Field label="Nome" required>
          <input autoFocus className={fieldClass} maxLength={100} placeholder="Ex: Domínio clinicasol.pt, Hospedagem"
            value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Valor (€)" required error={amount !== '' && !amountOk ? 'Indica um valor acima de 0' : undefined}>
            <input inputMode="decimal" className={fieldClass} maxLength={12} placeholder="Ex: 12,50"
              value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="Repetição">
            <select className={fieldClass} value={recurrence} onChange={(e) => setRecurrence(e.target.value as Recurrence)}>
              {(Object.keys(RECURRENCE_LABEL) as Recurrence[]).map((r) => <option key={r} value={r}>{RECURRENCE_LABEL[r]}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label={recurrence === 'ONCE' ? 'Data' : 'Começa em'} required>
            <input type="date" className={fieldClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </Field>
          {recurrence !== 'ONCE' && (
            <Field label="Acaba em (opcional)" error={endDate !== '' && endDate < startDate ? 'Não pode ser antes do início' : undefined}>
              <input type="date" className={fieldClass} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </Field>
          )}
        </div>
        <Field label="Pertence a uma venda (opcional)">
          <select className={fieldClass} value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
            <option value="">Custo geral do negócio</option>
            {sales.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>

        {save.isError && <p className="text-sm text-rose-600">Não foi possível guardar. Confirma os campos.</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={!valid || save.isPending}>Guardar</Button>
        </div>
      </form>
    </Modal>
  )
}
