import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { WidgetType } from '@/live/dashboard/model'
import { MAX_GRAPH_SIGNALS } from '@/live/dashboard/options'
import { DISPLAY_SIGNAL_DEFS } from '@/signals/signalRegistry'

/** Tela inteira: a lista é longa. Um sinal (rádio), ou até 7 no gráfico. */
export function SignalSheet({ type, onPick, onBack }: { type: WidgetType; onPick(signals: string[]): void; onBack(): void }) {
  const [chosen, setChosen] = useState<string[]>([])
  const many = type === 'GRAPH'

  function toggle(name: string) {
    if (!many) setChosen([name])
    else setChosen(chosen.includes(name) ? chosen.filter(n => n !== name) : [...chosen, name])
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <header className="flex flex-shrink-0 items-center justify-between gap-2 border-b border-surface-line bg-surface-elevated p-2">
        <Button variant="text" onClick={onBack}>Voltar</Button>
        <h2 className="text-sm font-semibold text-ink">{many ? `Sinais (até ${MAX_GRAPH_SIGNALS})` : 'Sinal'}</h2>
        <Button disabled={!chosen.length} onClick={() => onPick(chosen)}>Continuar</Button>
      </header>
      <ul className="mx-auto w-full max-w-md flex-1 overflow-auto p-2">
        {DISPLAY_SIGNAL_DEFS.map(def => (
          <li key={def.name}>
            <label className="flex min-h-touch-dense items-center gap-3 px-2 text-sm text-ink">
              <input type={many ? 'checkbox' : 'radio'} name="signal" checked={chosen.includes(def.name)}
                     disabled={many && chosen.length >= MAX_GRAPH_SIGNALS && !chosen.includes(def.name)}
                     onChange={() => toggle(def.name)} className="h-5 w-5 accent-accent" />
              {def.name}
              {def.unit && <span className="text-ink-label">{def.unit}</span>}
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}
