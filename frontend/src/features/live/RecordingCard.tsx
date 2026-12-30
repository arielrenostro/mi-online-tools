import { RecordingButtons, STATE_LABEL, useRecording } from '@/features/live/recordingControls'
import { formatElapsed, formatSize } from '@/live/recording/view'

export function RecordingCard() {
  const { state, durationMs, bytes, actions, message } = useRecording()

  return (
    <section aria-label="Gravação" className="flex flex-col gap-2 rounded-card border border-surface-line bg-surface-elevated p-4">
      <h2 className="text-xs font-medium text-ink-secondary">Gravação</h2>
      {state !== 'idle' && (
        <p className="text-sm text-ink-secondary">
          <span role="status" className="text-base font-semibold text-ink">{STATE_LABEL[state]}</span>
          <span className="tabular-nums"> · {formatElapsed(durationMs)} · {formatSize(bytes)}</span>
        </p>
      )}
      {message && <p role="status" className="text-sm text-ink-secondary">{message}</p>}
      {actions.length > 0 && <div className="flex gap-2"><RecordingButtons actions={actions} className="flex-1" /></div>}
    </section>
  )
}
