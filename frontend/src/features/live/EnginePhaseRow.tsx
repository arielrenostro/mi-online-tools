import { useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { PHASE_NAMES, type EnginePhase } from '@/live/master/phase'
import { phaseView } from '@/live/phaseView'
import { useLiveStore } from '@/store/liveStore'
import { useTelemetryStore } from '@/store/telemetryStore'

const button = 'w-full rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:border-gray-400 disabled:opacity-40'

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
    <section aria-label="Fase" className="rounded-xl border border-gray-800 bg-gray-900 px-3 py-2">
      <h2 className="text-xs font-medium text-gray-400">Fase</h2>
      <p className="my-1 text-sm text-gray-400">
        Fase do motor: <span className="text-base font-semibold text-gray-50">{label}</span>
      </p>
      {status && <p role="status" className="mb-2 text-xs text-amber-400">{status}</p>}
      {canRead
        ? <button onClick={readPhase} className={button}>Ler de novo</button>
        : <button onClick={() => setAsked(target)} disabled={target === null} className={button}>Inverter</button>}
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
