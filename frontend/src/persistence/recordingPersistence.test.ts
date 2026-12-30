import { describe, expect, it } from 'vitest'
import { memoryStorage } from '@/live/recording/memoryStorage'
import type { RecordingMeta } from '@/live/recording/recorder'
import { closeOrphans } from './recordingPersistence'

const meta = (id: string): RecordingMeta =>
  ({ id, filename: `${id}.csv`, startedAt: 1, durationMs: 0, bytes: 1, rows: 1, chunks: 1, closed: false })

/** Web Locks com os nomes dados já ocupados (por outra aba). */
const locks = (busy: string[]) => ({
  request: async (name: string, _options: unknown, callback: (lock: object | null) => unknown) =>
    callback(busy.includes(name) ? null : {}),
}) as unknown as LockManager

async function setup() {
  const storage = memoryStorage()
  await storage.save(meta('a'))
  await storage.save(meta('b'))
  return { storage, closed: async () => Object.fromEntries((await storage.list()).map(m => [m.id, m.closed])) }
}

describe('recuperação de gravações interrompidas', () => {
  it('diz quais ficaram sem dono, mesmo sem conseguir fechar', async () => {
    const t = await setup()
    t.storage.save = async () => { throw new Error('cheio') }
    expect(await closeOrphans(t.storage, locks(['miot:recording:b']), new Set())).toEqual(['a'])
  })

  it('não fecha a que outra aba está fazendo', async () => {
    const t = await setup()
    await closeOrphans(t.storage, locks(['miot:recording:b']), new Set())
    expect(await t.closed()).toEqual({ a: true, b: false })
  })

  it('não fecha a desta aba, e sem Web Locks fecha as demais', async () => {
    const t = await setup()
    await closeOrphans(t.storage, undefined, new Set(['a']))
    expect(await t.closed()).toEqual({ a: false, b: true })
  })
})
