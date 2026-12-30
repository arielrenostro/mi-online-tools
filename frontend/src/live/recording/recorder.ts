import { createFramePairer, CSV_HEADER, recordingFileName } from './csv'

export interface RecordingMeta {
  id: string
  filename: string
  startedAt: number
  /** Tempo gravado, sem pausas nem quedas. */
  durationMs: number
  /** Tamanho do CSV, cabeçalho incluído. */
  bytes: number
  rows: number
  chunks: number
  closed: boolean
}

export interface RecordingStorage {
  list(): Promise<RecordingMeta[]>
  /** Grava o bloco de número `meta.chunks - 1` junto com o registro. */
  append(meta: RecordingMeta, chunk: string): Promise<void>
  save(meta: RecordingMeta): Promise<void>
  readChunks(id: string): Promise<string[]>
  remove(id: string): Promise<void>
  /** A gravação não está mais sendo feita aqui, mesmo sem ter sido fechada. */
  release?(id: string): void
}

export type RecorderState = 'idle' | 'recording' | 'paused'
export interface RecorderSnapshot {
  state: RecorderState
  activeId: string | null
  durationMs: number
  bytes: number
  /** `save`: falhou e a gravação parou. `stuck`: a escrita não termina; as linhas seguem na memória. */
  error: 'save' | 'stuck' | null
}

export const IDLE_SNAPSHOT: RecorderSnapshot = { state: 'idle', activeId: null, durationMs: 0, bytes: 0, error: null }
export const FLUSH_MS = 1000
/** Intervalo entre linhas acima disto é buraco no log, não tempo gravado. */
export const MAX_ROW_GAP_MS = 3000
/** Escrita que passa disto está presa (ex.: outra aba segurando o banco). */
export const STUCK_MS = 5000

interface Session {
  meta: RecordingMeta
  simulated: boolean
  pending: string[]
  /** O registro como está no armazenamento; `null` antes do primeiro bloco. */
  saved: RecordingMeta | null
  failed: boolean
}

export function createRecorder({ storage, onChange, onStored }: {
  storage: RecordingStorage
  onChange(snapshot: RecorderSnapshot): void
  /** A lista de gravações mudou. */
  onStored(): void
}) {
  let session: Session | null = null
  let state: RecorderState = 'idle'
  let error: RecorderSnapshot['error'] = null
  let lastRowAt: number | null = null
  let timer: ReturnType<typeof setInterval> | undefined
  // Uma escrita por vez, na ordem em que foram pedidas.
  let queue = Promise.resolve()
  const pairer = createFramePairer()

  function emit() {
    onChange({
      state,
      activeId:   session?.meta.id ?? null,
      durationMs: session?.meta.durationMs ?? 0,
      bytes:      session?.meta.bytes ?? 0,
      error,
    })
  }

  function interrupt() {
    pairer.reset()
    lastRowAt = null
  }

  function end() {
    clearInterval(timer)
    session = null
    state = 'idle'
    interrupt()
  }

  async function write(s: Session) {
    if (s.failed || s.pending.length === 0) return
    const chunk = s.pending.join('')
    s.pending = []
    const { meta } = s
    const watchdog = setTimeout(() => {
      if (session !== s) return
      error = 'stuck'
      emit()
    }, STUCK_MS)
    try {
      if (meta.chunks === 0) {
        meta.filename = recordingFileName(meta.startedAt, s.simulated, (await storage.list()).map(m => m.filename))
      }
      meta.chunks += 1
      const next = { ...meta }
      await storage.append(next, chunk)
      s.saved = next
      if (error === 'stuck') { error = null; emit() }
      onStored()
    } catch {
      s.failed = true
      if (session === s) end()
      error = 'save'
      emit()
      await close(s)
      onStored()
    } finally {
      clearTimeout(watchdog)
    }
  }

  async function close(s: Session) {
    if (!s.saved) return storage.release?.(s.meta.id)
    // Sem conseguir fechar o registro, solta a gravação: a recuperação a fecha depois.
    await storage.save({ ...s.saved, closed: true }).catch(() => storage.release?.(s.meta.id))
  }

  function enqueue(task: () => Promise<void>) {
    queue = queue.then(task).catch(() => { /* cada tarefa trata o próprio erro */ })
    return queue
  }

  const flush = () => {
    const s = session
    return s ? enqueue(() => write(s)) : queue
  }

  return {
    start({ at, simulated }: { at: number; simulated: boolean }) {
      if (session) return
      session = {
        meta: { id: crypto.randomUUID(), filename: '', startedAt: at, durationMs: 0, bytes: 0, rows: 0, chunks: 0, closed: false },
        simulated, pending: [], saved: null, failed: false,
      }
      state = 'recording'
      error = null
      interrupt()
      timer = setInterval(() => { void flush() }, FLUSH_MS)
      emit()
    },

    pause() {
      if (state !== 'recording') return
      state = 'paused'
      interrupt()
      void flush()
      emit()
    },

    resume() {
      if (state !== 'paused') return
      state = 'recording'
      emit()
    },

    stop(): Promise<void> {
      const s = session
      if (!s) return queue
      end()
      emit()
      return enqueue(async () => {
        await write(s)
        if (s.failed || !s.saved) return
        await close(s)
        onStored()
      })
    },

    /** Só linhas que `decodeFrame` aceitou. */
    frame(line: string, at: number) {
      if (state !== 'recording' || !session) return
      const row = pairer.push(line, at)
      if (row === null) return
      const { meta } = session
      const delta = lastRowAt === null ? 0 : at - lastRowAt
      if (delta > 0 && delta <= MAX_ROW_GAP_MS) meta.durationMs += delta
      lastRowAt = at
      if (meta.rows === 0) meta.bytes = CSV_HEADER.length + 1
      meta.rows += 1
      meta.bytes += row.length + 1
      session.pending.push(`${row}\n`)
      emit()
    },

    gap: interrupt,
    flush,
  }
}
