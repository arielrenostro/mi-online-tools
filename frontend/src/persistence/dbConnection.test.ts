import { describe, expect, it, vi } from 'vitest'

interface Callbacks { blocking(): void; terminated(): void }
const opened: { close: ReturnType<typeof vi.fn>; callbacks: Callbacks }[] = []
vi.mock('idb', () => ({
  openDB: vi.fn(async (_name: string, _version: number, callbacks: Callbacks) => {
    const db = { close: vi.fn(), callbacks }
    opened.push(db)
    return db
  }),
}))

import { getDB } from './db'

describe('conexão com o IndexedDB', () => {
  it('é reaberta se o navegador a encerra, e cedida a uma versão mais nova', async () => {
    const first = await getDB()
    expect(await getDB()).toBe(first)
    opened[0].callbacks.terminated()
    const second = await getDB()
    expect(second).not.toBe(first)
    opened[1].callbacks.blocking()
    expect(opened[1].close).toHaveBeenCalled()
    expect(await getDB()).not.toBe(second)
  })
})
