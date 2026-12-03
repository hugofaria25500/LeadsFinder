import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Button, Field, Modal, fieldClass } from '../../components/ui'
import { parseEuros, todayIso } from '../crm/format'
import type { Sale } from '../sales/api'
import { saveDomain, type DomainItem } from './api'
import { addYears, cleanDomain } from './state'

/** Add (existing = undefined) or edit a client domain. `clients` = the won leads you can attach it to. */
export function DomainDialog({ existing, clients, onClose }: { existing?: DomainItem; clients: Sale[]; onClose: () => void }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(existing?.name ?? '')
  const [companyId, setCompanyId] = useState(existing?.companyId ? String(existing.companyId) : '')
  const [registrar, setRegistrar] = useState(existing?.registrar ?? '')
  const [registeredOn, setRegisteredOn] = useState(existing?.registeredOn ?? todayIso())
  const [expiresOn, setExpiresOn] = useState(existing?.expiresOn ?? addYears(todayIso(), 1))
  const [cost, setCost] = useState(existing?.annualCost != null ? String(existing.annualCost).replace('.', ',') : '')

  const domain = cleanDomain(name)
  const euros = parseEuros(cost)
  const costOk = cost.trim() === '' || (euros != null && !Number.isNaN(euros))
  const datesOk = expiresOn > registeredOn
  const valid = domain.includes('.') && datesOk && costOk

  const save = useMutation({
    mutationFn: () => saveDomain(existing?.id ?? null, {
      name: domain, companyId: companyId === '' ? null : Number(companyId),
      registrar: registrar.trim() === '' ? null : registrar.trim(), registeredOn, expiresOn,
      annualCost: cost.trim() === '' ? null : euros,
    }),
    onSuccess: () => {
      for (const key of ['domains', 'finance', 'sales']) queryClient.invalidateQueries({ queryKey: [key] })
      onClose()
    },
  })

  return (
    <Modal title={existing ? 'Editar domínio' : 'Novo domínio'} onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate() }}>
        <Field label="Domínio" required>
          <input autoFocus className={fieldClass} maxLength={253} placeholder="clinicasol.pt" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Cliente (opcional)">
          <select className={fieldClass} value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
            <option value="">Sem cliente</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Registado em" required>
            <input type="date" className={fieldClass} value={registeredOn} onChange={(e) => {
              // Keep "one year" between the two dates while the expiry was not changed by hand.
              if (expiresOn === addYears(registeredOn, 1) && e.target.value) setExpiresOn(addYears(e.target.value, 1))
              setRegisteredOn(e.target.value)
            }} />
          </Field>
          <Field label="Expira em" required error={!datesOk ? 'Tem de ser depois do registo' : undefined}>
            <input type="date" className={fieldClass} value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Custo por ano (€)" error={!costOk ? 'O valor não é válido' : undefined}>
            <input inputMode="decimal" className={fieldClass} maxLength={12} placeholder="Ex: 14,50" value={cost} onChange={(e) => setCost(e.target.value)} />
          </Field>
          <Field label="Registado em (empresa)">
            <input className={fieldClass} maxLength={100} placeholder="Ex: Dominios.pt" value={registrar} onChange={(e) => setRegistrar(e.target.value)} />
          </Field>
        </div>
        <p className="text-xs text-slate-500">O custo anual entra sozinho nos custos e no lucro da página Vendas.</p>

        {save.isError && <p className="text-sm text-rose-600">Não foi possível guardar. O domínio já existe ou o nome não é válido.</p>}
        <div className="flex justify-end gap-2">
          <Button type="button" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={!valid || save.isPending}>Guardar</Button>
        </div>
      </form>
    </Modal>
  )
}
