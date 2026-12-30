import { RecordingButtons, STATE_LABEL, useRecording } from '@/features/live/recordingControls'
import { formatElapsed } from '@/live/recording/view'

/** Controle compacto dos Painéis; uma linha própria, para não cobrir os widgets. */
export function RecordingBar() {
  const { state, durationMs, ready, actions, message } = useRecording()
  if (state === 'idle' && !ready) return null

  return (
    <div aria-label="Gravação" role="group" className="flex flex-shrink-0 flex-wrap items-center justify-center gap-2 px-2 py-1">
      {state !== 'idle' && (
        <span className="text-sm tabular-nums text-ink">
          <span aria-hidden="true" className={state === 'recording' ? 'text-red-500' : 'text-ink-label'}>● </span>
          <span role="status">{STATE_LABEL[state]}</span> {formatElapsed(durationMs)}
        </span>
      )}
      {message && <span role="status" className="text-sm text-warning">{message}</span>}
      <RecordingButtons actions={actions} />
    </div>
  )
}
