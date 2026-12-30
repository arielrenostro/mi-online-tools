import { beforeEach, describe, expect, it, vi } from 'vitest'
import { memoryStorage } from '@/live/recording/memoryStorage'

const ls = new Map<string, unknown>()
vi.mock('@/persistence/localStorage', () => ({
  lsGet: (k: string) => (ls.has(k) ? ls.get(k) : null),
  lsSet: (k: string, v: unknown) => { ls.set(k, v) },
}))
let storage = memoryStorage()
vi.mock('@/persistence/recordingPersistence', () => ({
  get recordingStorage() { return storage },
}))

const d01 = '#D01;1161;40;104;32;26;973;169;3;513;14;0;0010;1000;1101;00;175'
const d02 = '#D02;142;366;329;1030;344;19;1;1000;1019;1170;100;7;638;5001;0;3'

async function setup() {
  vi.resetModules()
  const { useRecordingStore } = await import('./recordingStore')
  const s = () => useRecordingStore.getState()
  const pair = () => { s().onFrame(d01, false); s().onFrame(d02, false) }
  return { s, pair }
}
const settle = () => new Promise(resolve => setTimeout(resolve, 0))

beforeEach(() => { ls.clear(); storage = memoryStorage() })

describe('automático', () => {
  it('desligado por padrão: quadros não iniciam gravação', async () => {
    const t = await setup()
    t.pair()
    expect(t.s().auto).toBe(false)
    expect(t.s().state).toBe('idle')
  })

  it('ligado: o primeiro quadro inicia', async () => {
    const t = await setup()
    t.s().setAuto(true)
    t.pair()
    expect(t.s().state).toBe('recording')
    expect(t.s().bytes).toBeGreaterThan(0)
  })

  it('depois de parar, só volta após uma desconexão voluntária', async () => {
    const t = await setup()
    t.s().setAuto(true)
    t.pair()
    t.s().stop()
    t.pair()
    expect(t.s().state).toBe('idle')
    t.s().onVoluntaryEnd()
    t.pair()
    expect(t.s().state).toBe('recording')
  })

  it('não recomeça sozinho depois de falha ao salvar', async () => {
    const t = await setup()
    t.s().setAuto(true)
    storage.failAppend = true
    t.pair()
    t.s().pause()
    await settle()
    expect(t.s().error).toBe('save')
    t.pair()
    expect(t.s().state).toBe('idle')
  })

  it('é lembrado; valor salvo inválido vira desligado', async () => {
    (await setup()).s().setAuto(true)
    expect((await setup()).s().auto).toBe(true)
    ls.set('miot:recording', { auto: 'sim' })
    expect((await setup()).s().auto).toBe(false)
  })
})

describe('fim e lista', () => {
  it('desconexão voluntária fecha uma gravação pausada', async () => {
    const t = await setup()
    t.s().start(false)
    t.pair()
    t.s().pause()
    t.s().onVoluntaryEnd()
    await settle()
    expect(t.s().state).toBe('idle')
    expect(t.s().list).toMatchObject([{ closed: true, rows: 1 }])
  })

  it('lista da mais recente para a mais antiga, e remove', async () => {
    const base = { filename: 'x.csv', durationMs: 0, bytes: 1, rows: 1, chunks: 1, closed: true }
    await storage.save({ ...base, id: 'velha', startedAt: 1 })
    await storage.save({ ...base, id: 'nova', startedAt: 2 })
    const t = await setup()
    await t.s().refresh()
    expect(t.s().list.map(m => m.id)).toEqual(['nova', 'velha'])
    await t.s().remove('nova')
    expect(t.s().list.map(m => m.id)).toEqual(['velha'])
  })
})
