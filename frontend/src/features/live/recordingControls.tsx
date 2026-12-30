import { Button } from '@/components/ui/Button'
import { recordingView, type RecordingAction } from '@/live/recording/view'
import { useLiveStore } from '@/store/liveStore'
import { useRecordingStore } from '@/store/recordingStore'
import { useTelemetryStore } from '@/store/telemetryStore'

/** Estado e botões da gravação, para o cartão da tela ECU e a barra dos Painéis. */
export function useRecording() {
  const state      = useRecordingStore(s => s.state)
  const durationMs = useRecordingStore(s => s.durationMs)
  const bytes      = useRecordingStore(s => s.bytes)
  const auto       = useRecordingStore(s => s.auto && !s.suppressed)
  const error      = useRecordingStore(s => s.error)
  const ready      = useTelemetryStore(s => s.phase === 'streaming' && !s.noData)
  return { state, durationMs, bytes, ready, ...recordingView({ state, ready, auto, error }) }
}

const LABEL: Record<RecordingAction, string> = { start: 'Gravar', pause: 'Pausar', resume: 'Retomar', stop: 'Parar' }

export function RecordingButtons({ actions, className }: { actions: RecordingAction[]; className?: string }) {
  function run(action: RecordingAction) {
    const store = useRecordingStore.getState()
    if (action === 'start') store.start(useLiveStore.getState().simulating)
    else store[action]()
  }
  return (
    <>
      {actions.map(action => (
        <Button key={action} variant={action === 'start' ? 'primary' : 'secondary'} className={className} onClick={() => run(action)}>
          {LABEL[action]}
        </Button>
      ))}
    </>
  )
}

export const STATE_LABEL = { idle: null, recording: 'Gravando', paused: 'Pausada' } as const
