import { STATUSES, STATUS_LABEL, STATUS_STYLE, type Status } from './types'

/** A dropdown that looks like a coloured badge, used to change a lead's stage in one click. */
export function StatusSelect({ value, onChange, disabled }: { value: Status; onChange: (s: Status) => void; disabled?: boolean }) {
  return (
    <select
      value={value}
      disabled={disabled}
      aria-label="Estado"
      onClick={(e) => e.stopPropagation()} // clicking it must not open the row's drawer
      onChange={(e) => onChange(e.target.value as Status)}
      className={`w-36 cursor-pointer appearance-none [&_option]:bg-surface [&_option]:text-slate-900 rounded-full border-0 px-3 py-1 text-center text-xs font-semibold [text-align-last:center] transition hover:brightness-110 focus:outline-none
        focus-visible:ring-2 focus-visible:ring-indigo-500 ${STATUS_STYLE[value]}`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>{STATUS_LABEL[s]}</option>
      ))}
    </select>
  )
}
