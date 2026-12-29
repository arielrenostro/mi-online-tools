import { useMemo } from 'react'
import { withDerived } from '@/live/master/liveValues'
import { signalOriginHint } from '@/signals/signalOrigin'
import { DISPLAY_SIGNAL_DEFS } from '@/signals/signalRegistry'
import { useConstantsStore } from '@/store/constantsStore'
import { useTelemetryStore } from '@/store/telemetryStore'

/** Todos os sinais do app, com o último valor recebido; os que ainda não chegaram ficam em "—". */
export function SignalList() {
  const values    = useTelemetryStore(s => s.values)
  const constants = useConstantsStore(s => s.values)
  const row = useMemo(() => (values ? withDerived(values, constants) : null), [values, constants])

  return (
    <section aria-label="Sinais" className="rounded-xl border border-gray-800 bg-gray-950 p-3">
      <h2 className="mb-1 text-xs font-medium text-gray-400">Sinais</h2>
      {/* Colunas de CSS: a ordem dos sinais desce a primeira coluna e segue na segunda. */}
      <dl className="gap-x-6 text-sm sm:columns-2">
        {DISPLAY_SIGNAL_DEFS.map(def => {
          const value = row?.[def.name]
          return (
            <div key={def.name} title={signalOriginHint(def.name)}
                 className="flex break-inside-avoid justify-between gap-3 border-b border-gray-800/50 py-1">
              <dt className="truncate text-gray-300">{def.name}</dt>
              <dd className="tabular-nums text-gray-100">{value === undefined ? '—' : def.format(value)}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
