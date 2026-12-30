import type { RecordingMeta, RecordingStorage } from '@/live/recording/recorder'
import { getDB } from './db'

const lockName = (id: string) => `miot:recording:${id}`
const lockManager = () => (typeof navigator === 'undefined' ? undefined : navigator.locks)
/** Gravações abertas nesta aba, com quem solta o Web Lock de cada uma. */
const held = new Map<string, () => void>()

/** O lock diz às outras abas que a gravação está em andamento; vale até ela fechar ou a aba sumir. */
async function hold(id: string): Promise<void> {
  if (held.has(id)) return
  held.set(id, () => {})
  const locks = lockManager()
  if (!locks) return
  await new Promise<void>(granted => {
    void locks.request(lockName(id), () => new Promise<void>(release => {
      held.set(id, release)
      granted()
    }))
  })
}

function release(id: string) {
  held.get(id)?.()
  held.delete(id)
}

export const recordingStorage: RecordingStorage = {
  async list() {
    const db = await getDB()
    return db.getAll('recordings')
  },
  async append(meta, chunk) {
    await hold(meta.id)
    const db = await getDB()
    const tx = db.transaction(['recordings', 'recording-chunks'], 'readwrite')
    await Promise.all([
      tx.objectStore('recording-chunks').put({ recordingId: meta.id, seq: meta.chunks - 1, data: chunk }),
      tx.objectStore('recordings').put(meta),
      tx.done,
    ])
  },
  async save(meta) {
    const db = await getDB()
    await db.put('recordings', meta)
    if (meta.closed) release(meta.id)
  },
  async readChunks(id) {
    const db = await getDB()
    const chunks: { data: string }[] = await db.getAll('recording-chunks', chunksOf(id))
    return chunks.map(c => c.data)
  },
  async remove(id) {
    const db = await getDB()
    const tx = db.transaction(['recordings', 'recording-chunks'], 'readwrite')
    await Promise.all([
      tx.objectStore('recording-chunks').delete(chunksOf(id)),
      tx.objectStore('recordings').delete(id),
      tx.done,
    ])
    release(id)
  },
  release,
}

/** Todos os blocos de uma gravação, em ordem de `seq`. */
const chunksOf = (id: string) => IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER])

/** Fecha as gravações abertas que nenhuma aba está fazendo e devolve os ids delas. */
export async function closeOrphans(
  storage: Pick<RecordingStorage, 'list' | 'save'>,
  locks: LockManager | undefined,
  own: { has(id: string): boolean },
): Promise<string[]> {
  const orphans: string[] = []
  for (const { id, closed } of await storage.list()) {
    if (closed || own.has(id)) continue
    // Relê já com o lock: a outra aba pode ter acabado de fechar a gravação com mais linhas.
    const close = async () => {
      const meta: RecordingMeta | undefined = (await storage.list()).find(m => m.id === id)
      if (!meta || meta.closed) return
      orphans.push(id)
      // Sem espaço para fechar o registro, ela ainda assim está parada e pode ser exportada.
      await storage.save({ ...meta, closed: true }).catch(() => {})
    }
    if (!locks) await close()
    else await locks.request(lockName(id), { ifAvailable: true }, async lock => { if (lock) await close() })
  }
  return orphans
}

export const recoverRecordings = () => closeOrphans(recordingStorage, lockManager(), held)
