import { PANEL_SIGNALS, panelValue } from '@/live/panel'
import { useLiveStore } from '@/store/liveStore'
import { useTelemetryStore } from '@/store/telemetryStore'

/** Painel fixo: poucos sinais em posições fixas, grandes, com o mínimo e o máximo da sessão. */
export function LivePanel() {
  const values    = useTelemetryStore(s => s.values)
  const extremes  = useTelemetryStore(s => s.extremes)
  const streaming = useTelemetryStore(s => s.phase === 'streaming' && !s.noData)
  const connected = useLiveStore(s => s.link === 'open' && s.bridge?.state === 'connected')
  const stale = !connected || !streaming

  return (
    <section
      aria-label="Painel"
      className="grid h-[calc(100cqh-1rem)] min-h-[11rem] flex-shrink-0 grid-cols-2 grid-rows-6 gap-1 landscape:grid-cols-4 landscape:grid-rows-3"
    >
      {PANEL_SIGNALS.map(({ def, wide }) => {
        const value = values?.[def.name]
        const range = extremes[def.name]
        return (
          <div
            key={def.name}
            className={`flex min-h-0 flex-col overflow-hidden rounded-lg border border-gray-800 bg-gray-900 px-2 py-0.5 [container-type:size] ${wide ? 'col-span-2' : ''}`}
          >
            <div className="truncate text-center text-[clamp(10px,18cqh,14px)] leading-tight text-gray-400">
              {def.name}{def.unit && def.unit !== def.name && ` · ${def.unit}`}
            </div>
            <div className={`flex min-h-0 flex-1 items-center justify-center text-[min(48cqh,22cqw)] font-semibold leading-none tabular-nums ${stale ? 'text-gray-600' : 'text-gray-50'}`}>
              {value === undefined ? '—' : panelValue(def, value)}
            </div>
            <div className={`flex h-[1.2em] justify-between gap-2 text-[clamp(11px,19cqh,15px)] leading-tight tabular-nums ${stale ? 'text-gray-600' : 'text-gray-400'}`}>
              {range && (
                <>
                  <span>mín {panelValue(def, range.min)}</span>
                  <span>máx {panelValue(def, range.max)}</span>
                </>
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}
