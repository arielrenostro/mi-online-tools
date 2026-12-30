import { useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { PHASE_NAMES, type EnginePhase } from '@/live/master/phase'
import { phaseView } from '@/live/phaseView'
import { useLiveStore } from '@/store/liveStore'
import { useTelemetryStore } from '@/store/telemetryStore'

/** Fase do motor, com a inversão atrás de uma confirmação: a troca é gravada na RAM da ECU. */
export function EnginePhaseRow() {
  const engine = useTelemetryStore(s => s.engine)
  const ready  = useTelemetryStore(s => s.phase === 'streaming' && !s.noData)
  const rpm    = useTelemetryStore(s => s.values?.['RPM'])
  const { readPhase, invertPhase } = useLiveStore.getState()
  const [asked, setAsked] = useState<EnginePhase | null>(null)
  const { label, target, canRead, status } = phaseView(engine, ready)

  // A confirmação some se a fase deixar de ser conhecida, e não volta sozinha.
  if (asked !== null && target !== asked) setAsked(null)

  return (
    <section aria-label="Fase" className="rounded-card border border-surface-line bg-surface-elevated p-4">
      <h2 className="text-xs font-medium text-gray-400">Fase</h2>
      <p className="my-1 text-sm text-gray-400">
        Fase do motor: <span className="text-base font-semibold text-gray-50">{label}</span>
      </p>
      {status && <p role="status" className="mb-2 text-xs text-amber-400">{status}</p>}
      {canRead && <Button variant="secondary" onClick={readPhase} className="w-full">Ler de novo</Button>}
      {target !== null && <Button variant="secondary" onClick={() => setAsked(target)} className="w-full">Inverter</Button>}
      <ConfirmDialog
        open={asked !== null}
        onClose={() => setAsked(null)}
        onConfirm={() => { if (asked !== null) invertPhase(asked); setAsked(null) }}
        title="Inverter a fase do motor"
        message={`A fase passa para ${asked === null ? '' : PHASE_NAMES[asked]}. RPM atual: ${rpm ?? '—'}. Com o motor girando, a troca pode falhar ou apagar o motor. Nada é gravado na memória: ao desligar a ECU, a fase anterior volta.`}
        confirmLabel="Inverter"
      />
    </section>
  )
}
