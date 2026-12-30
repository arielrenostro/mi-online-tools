import { create } from 'zustand'
import { createRecorder, IDLE_SNAPSHOT, type RecorderSnapshot, type RecordingMeta } from '@/live/recording/recorder'
import { lsGet, lsSet } from '@/persistence/localStorage'
import { recordingStorage } from '@/persistence/recordingPersistence'

export const RECORDING_KEY = 'miot:recording'

interface State extends RecorderSnapshot {
  /** Gravar sozinho quando a ECU começar a transmitir. */
  auto: boolean
  list: RecordingMeta[]
}
interface Actions {
  setAuto(on: boolean): void
  start(simulated: boolean): void
  pause(): void
  resume(): void
  stop(): void
  refresh(): Promise<void>
  remove(id: string): Promise<void>
  onFrame(line: string, simulated: boolean): void
  onGap(): void
  /** O usuário encerrou a conexão: fecha a gravação e libera o automático. */
  onVoluntaryEnd(): void
}

export const useRecordingStore = create<State & Actions>()((set, get) => {
  /** O automático não recomeça depois de "Parar" (ou de falha ao salvar). */
  let suppressed = false

  const recorder = createRecorder({
    storage:  recordingStorage,
    onChange: snapshot => {
      if (snapshot.error) suppressed = true
      set(snapshot)
    },
    onStored: () => { void get().refresh() },
  })

  function start(simulated: boolean) {
    // Sem isso o navegador pode apagar as gravações quando faltar espaço.
    if (typeof navigator !== 'undefined') void navigator.storage?.persist?.().catch(() => {})
    recorder.start({ at: Date.now(), simulated })
  }

  if (typeof document !== 'undefined') {
    // Em segundo plano o app pode ser encerrado: salva o que falta.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') void recorder.flush()
    })
    window.addEventListener('pagehide', () => { void recorder.flush() })
  }

  return {
    ...IDLE_SNAPSHOT,
    auto: lsGet<{ auto?: unknown }>(RECORDING_KEY)?.auto === true,
    list: [],

    setAuto(on) {
      set({ auto: on })
      lsSet(RECORDING_KEY, { auto: on })
    },
    start,
    pause:  () => recorder.pause(),
    resume: () => recorder.resume(),
    stop() {
      suppressed = true
      void recorder.stop()
    },
    async refresh() {
      try {
        const list = await recordingStorage.list()
        set({ list: list.sort((a, b) => b.startedAt - a.startedAt) })
      } catch { /* sem armazenamento legível: a lista fica como está */ }
    },
    async remove(id) {
      await recordingStorage.remove(id)
      await get().refresh()
    },
    onFrame(line, simulated) {
      if (get().state === 'idle' && get().auto && !suppressed) start(simulated)
      recorder.frame(line, Date.now())
    },
    onGap: () => recorder.gap(),
    onVoluntaryEnd() {
      void recorder.stop()
      suppressed = false
    },
  }
})
