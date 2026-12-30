import { create } from 'zustand'
import { createRecorder, IDLE_SNAPSHOT, type RecorderSnapshot, type RecordingMeta } from '@/live/recording/recorder'
import { lsGet, lsSet } from '@/persistence/localStorage'
import { recordingStorage, recoverRecordings } from '@/persistence/recordingPersistence'

export const RECORDING_KEY = 'miot:recording'

interface State extends RecorderSnapshot {
  /** Gravar sozinho quando a ECU começar a transmitir. */
  auto: boolean
  /** O automático não recomeça depois de "Parar" (ou de falha ao salvar). */
  suppressed: boolean
  list: RecordingMeta[]
}
interface Actions {
  setAuto(on: boolean): void
  start(simulated: boolean): void
  pause(): void
  resume(): void
  stop(): void
  /** Salva o que ainda está na memória. */
  flush(): Promise<void>
  refresh(): Promise<void>
  /** Fecha as gravações que ninguém está fazendo e atualiza a lista. */
  recover(): Promise<void>
  /** O usuário pediu uma conexão: o automático volta a valer. */
  allowAuto(): void
  remove(id: string): Promise<void>
  onFrame(line: string, simulated: boolean): void
  onGap(): void
  /** O usuário encerrou a conexão: fecha a gravação e libera o automático. */
  onVoluntaryEnd(): void
}

export const useRecordingStore = create<State & Actions>()((set, get) => {
  /** Paradas, mesmo que o registro não tenha podido ser fechado. */
  const orphaned = new Set<string>()

  const recorder = createRecorder({
    storage:  recordingStorage,
    onChange: snapshot => {
      set(snapshot.error === 'save' ? { ...snapshot, suppressed: true } : snapshot)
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
    suppressed: false,

    setAuto(on) {
      set({ auto: on })
      lsSet(RECORDING_KEY, { auto: on })
    },
    start,
    pause:  () => recorder.pause(),
    resume: () => recorder.resume(),
    flush:  () => recorder.flush(),
    stop() {
      set({ suppressed: true })
      void recorder.stop()
    },
    async refresh() {
      try {
        const list = await recordingStorage.list()
        set({ list: list
          .map(m => orphaned.has(m.id) ? { ...m, closed: true } : m)
          .sort((a, b) => b.startedAt - a.startedAt) })
      } catch { /* sem armazenamento legível: a lista fica como está */ }
    },
    async recover() {
      try {
        for (const id of await recoverRecordings()) orphaned.add(id)
      } catch { /* tenta de novo na próxima vez */ }
      await get().refresh()
    },
    allowAuto: () => set({ suppressed: false }),
    async remove(id) {
      await recordingStorage.remove(id)
      await get().refresh()
    },
    onFrame(line, simulated) {
      if (get().state === 'idle' && get().auto && !get().suppressed) start(simulated)
      recorder.frame(line, Date.now())
    },
    onGap: () => recorder.gap(),
    onVoluntaryEnd() {
      void recorder.stop()
      set({ suppressed: false })
    },
  }
})
