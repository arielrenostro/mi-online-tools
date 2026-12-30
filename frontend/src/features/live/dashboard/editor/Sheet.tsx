import type { ReactNode } from 'react'

/** Folha de um passo, abaixo da prévia: não a cobre. */
export function Sheet({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex max-h-[60%] flex-shrink-0 flex-col gap-3 overflow-auto border-t border-surface-line bg-surface-elevated p-3">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {children}
    </section>
  )
}

export function Stepper({ label, value, canDecrease, canIncrease, onStep }: {
  label: string; value: number; canDecrease: boolean; canIncrease: boolean; onStep(delta: 1 | -1): void
}) {
  const button = 'flex h-11 w-11 items-center justify-center rounded-control border border-gray-700 text-lg text-ink disabled:opacity-30'
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-ink-secondary">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Diminuir ${label.toLowerCase()}`} className={button} disabled={!canDecrease} onClick={() => onStep(-1)}>−</button>
        <output className="w-8 text-center text-ink">{value}</output>
        <button type="button" aria-label={`Aumentar ${label.toLowerCase()}`} className={button} disabled={!canIncrease} onClick={() => onStep(1)}>+</button>
      </div>
    </div>
  )
}
