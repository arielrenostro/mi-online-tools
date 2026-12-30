import { Button } from '@/components/ui/Button'
import { formatDuration, formatSize, recordingView, type RecordingAction } from '@/live/recording/view'
import { useLiveStore } from '@/store/liveStore'
import { useRecordingStore } from '@/store/recordingStore'
import { useTelemetryStore } from '@/store/telemetryStore'

const LABEL: Record<RecordingAction, string> = { start: 'Iniciar', pause: 'Pausar', resume: 'Retomar', stop: 'Parar' }

function run(action: RecordingAction) {
  const store = useRecordingStore.getState()
  if (action === 'start') store.start(useLiveStore.getState().simulating)
  else store[action]()
}

export function CurrentRecording() {
  const state      = useRecordingStore(s => s.state)
  const durationMs = useRecordingStore(s => s.durationMs)
  const bytes      = useRecordingStore(s => s.bytes)
  const auto       = useRecordingStore(s => s.auto && !s.suppressed)
  const error      = useRecordingStore(s => s.error)
  const ready      = useTelemetryStore(s => s.phase === 'streaming' && !s.noData)
  const { actions, canStart, message } = recordingView({ state, ready, auto, error })

  return (
    <section aria-labelledby="current-recording-title" className="flex flex-col gap-2 border-b border-surface-line px-4 pb-3 pt-4">
      <h2 id="current-recording-title" className="text-xs font-medium text-ink-secondary">Gravação atual</h2>
      <div className="flex gap-2">
        {actions.map(action => (
          <Button key={action} variant={action === 'start' ? 'primary' : 'secondary'} className="flex-1"
                  disabled={action === 'start' && !canStart} onClick={() => run(action)}>
            {LABEL[action]}
          </Button>
        ))}
      </div>
      <p className="flex items-center justify-center gap-2 text-sm tabular-nums text-ink">
        {state === 'recording' && <span aria-hidden="true" className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />}
        {state === 'idle' ? 'Nenhuma gravação em andamento' : `${formatDuration(durationMs)} · ${formatSize(bytes)}`}
      </p>
      {message && <p role="status" className="text-center text-xs font-bold text-ink">{message}</p>}
    </section>
  )
}
