import { ValueCell } from '@/components/ui/ValueCell'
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
          <ValueCell
            key={def.name}
            label={def.unit && def.unit !== def.name ? `${def.name} · ${def.unit}` : def.name}
            value={value === undefined ? '—' : panelValue(def, value)}
            min={range && panelValue(def, range.min)}
            max={range && panelValue(def, range.max)}
            stale={stale}
            className={wide ? 'col-span-2' : ''}
          />
        )
      })}
    </section>
  )
}
