import type { RecordingAction } from '@/live/recording/view'
import { useLiveStore } from '@/store/liveStore'
import { useRecordingStore } from '@/store/recordingStore'

/** O mesmo caminho para Gravações e para o botão dos Painéis. */
export function runRecordingAction(action: RecordingAction) {
  const store = useRecordingStore.getState()
  if (action === 'start') store.start(useLiveStore.getState().simulating)
  else store[action]()
}
