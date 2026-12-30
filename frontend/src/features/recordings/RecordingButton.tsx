import { Icon, type IconName } from '@/components/ui/Icon'
import { recordingView, type RecordingAction } from '@/live/recording/view'
import { useRecordingStore } from '@/store/recordingStore'
import { useTelemetryStore } from '@/store/telemetryStore'
import { runRecordingAction } from './runRecordingAction'

/** "Parar" fica só em Gravações: nunca é a primeira ação de um estado. */
const BUTTON: Record<Exclude<RecordingAction, 'stop'>, { label: string; icon: IconName }> = {
  start:  { label: 'Iniciar gravação', icon: 'record' },
  pause:  { label: 'Pausar gravação',  icon: 'pause' },
  resume: { label: 'Retomar gravação', icon: 'play' },
}

export function RecordingButton() {
  const state = useRecordingStore(s => s.state)
  const ready = useTelemetryStore(s => s.phase === 'streaming' && !s.noData)
  const { actions, canStart } = recordingView({ state, ready, auto: false, error: null })
  const action = actions[0] as keyof typeof BUTTON
  const { label, icon } = BUTTON[action]

  return (
    <button type="button" onClick={() => runRecordingAction(action)} disabled={action === 'start' && !canStart}
            aria-label={label} title={label}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-accent disabled:cursor-not-allowed disabled:opacity-40">
      <Icon name={icon} />
    </button>
  )
}
