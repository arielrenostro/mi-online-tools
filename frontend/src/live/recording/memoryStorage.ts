import type { RecordingMeta, RecordingStorage } from './recorder'

/** Armazenamento em memória, para os testes do gravador e do store. */
export function memoryStorage() {
  const metas = new Map<string, RecordingMeta>()
  const chunks = new Map<string, string[]>()
  const storage: RecordingStorage & { failAppend: boolean } = {
    failAppend: false,
    async list() { return [...metas.values()].map(m => ({ ...m })) },
    async append(meta, chunk) {
      if (storage.failAppend) throw new Error('cheio')
      metas.set(meta.id, { ...meta })
      const list = chunks.get(meta.id) ?? []
      list[meta.chunks - 1] = chunk
      chunks.set(meta.id, list)
    },
    async save(meta) { metas.set(meta.id, { ...meta }) },
    async readChunks(id) { return [...(chunks.get(id) ?? [])] },
    async remove(id) { metas.delete(id); chunks.delete(id) },
  }
  return storage
}
