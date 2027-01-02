import type { ConnectionMode } from '@/live/webSerial'
import { useLiveStore } from '@/store/liveStore'

const OPTIONS: { value: ConnectionMode; label: string }[] = [
  { value: 'bridge', label: 'Ponte WiFi' },
  { value: 'serial', label: 'Serial' },
]

/** Por onde o app alcança a Master. Discreto: o destaque do cartão é o botão de conectar. */
export function ModeChooser() {
  const mode    = useLiveStore(s => s.mode)
  const setMode = useLiveStore(s => s.setMode)

  return (
    <div role="group" aria-label="Forma de conexão" className="flex gap-1 rounded-control bg-surface p-1">
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={mode === value}
          onClick={() => setMode(value)}
          className={`min-h-touch-dense flex-1 rounded-control px-3 text-sm ${
            mode === value ? 'bg-surface-line font-medium text-ink' : 'text-ink-label hover:text-ink'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
