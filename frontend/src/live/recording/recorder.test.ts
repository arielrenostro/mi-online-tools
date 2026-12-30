import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CSV_HEADER } from './csv'
import { createRecorder, FLUSH_MS, STUCK_MS, type RecorderSnapshot } from './recorder'
import { memoryStorage } from './memoryStorage'

const d01 = '#D01;1161;40;104;32;26;973;169;3;513;14;0;0010;1000;1101;00;175'
const d02 = '#D02;142;366;329;1030;344;19;1;1000;1019;1170;100;7;638;5001;0;3'
const AT = 1788734402000

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

function setup() {
  const storage = memoryStorage()
  let snapshot: RecorderSnapshot | undefined
  const onStored = vi.fn()
  const recorder = createRecorder({ storage, onChange: s => { snapshot = s }, onStored })
  const pair = (at: number) => { recorder.frame(d01, at); recorder.frame(d02, at) }
  const row = (at: number) => `${at};;${d01};${d02}\n`
  const only = async () => (await storage.list())[0]
  const file = async () => [`${CSV_HEADER}\n`, ...(await storage.readChunks((await only()).id))].join('')
  return { storage, recorder, pair, row, only, file, onStored, snapshot: () => snapshot! }
}
const start = { at: AT, simulated: false }

describe('gravador', () => {
  it('só escreve no intervalo, com linhas e tamanho certos', async () => {
    const t = setup()
    t.recorder.start(start)
    t.pair(AT)
    t.pair(AT + 100)
    expect(await t.storage.list()).toEqual([])
    await vi.advanceTimersByTimeAsync(FLUSH_MS)
    const expected = `${CSV_HEADER}\n${t.row(AT)}${t.row(AT + 100)}`
    expect(await t.file()).toBe(expected)
    expect(await t.only()).toMatchObject({ rows: 2, chunks: 1, bytes: expected.length, durationMs: 100, closed: false, startedAt: AT })
    expect(t.snapshot()).toMatchObject({ state: 'recording', bytes: expected.length, durationMs: 100 })
    expect(t.snapshot().activeId).toBe((await t.only()).id)
  })

  it('pausada não grava linha nem soma duração', async () => {
    const t = setup()
    t.recorder.start(start)
    t.pair(AT)
    t.recorder.pause()
    t.pair(AT + 100)
    t.recorder.resume()
    t.pair(AT + 200)
    await t.recorder.stop()
    expect(await t.only()).toMatchObject({ rows: 2, durationMs: 0, closed: true })
  })

  it('não soma buraco longo nem relógio que voltou', async () => {
    const t = setup()
    t.recorder.start(start)
    t.pair(AT)
    t.pair(AT + 100)
    t.pair(AT + 60_000)
    t.pair(AT - 5_000)
    await t.recorder.stop()
    expect(await t.only()).toMatchObject({ rows: 4, durationMs: 100 })
  })

  it('gap descarta o #D01 pendente', async () => {
    const t = setup()
    t.recorder.start(start)
    t.recorder.frame(d01, AT)
    t.recorder.gap()
    t.recorder.frame(d02, AT + 100)
    await t.recorder.stop()
    expect(await t.storage.list()).toEqual([])
  })

  it('parada antes da primeira linha não cria registro', async () => {
    const t = setup()
    t.recorder.start(start)
    await t.recorder.stop()
    expect(await t.storage.list()).toEqual([])
    expect(t.snapshot()).toMatchObject({ state: 'idle', activeId: null })
  })

  it('parar fecha com o que faltava, uma vez só, mesmo com escrita em andamento', async () => {
    const t = setup()
    t.recorder.start(start)
    t.pair(AT)
    const flushing = t.recorder.flush()
    t.pair(AT + 100)
    await Promise.all([t.recorder.stop(), t.recorder.stop(), flushing])
    expect(await t.file()).toBe(`${CSV_HEADER}\n${t.row(AT)}${t.row(AT + 100)}`)
    expect(await t.only()).toMatchObject({ rows: 2, closed: true })
    expect(t.onStored).toHaveBeenCalled()
  })

  it('iniciar de novo não faz nada; depois de parar, é outra gravação', async () => {
    const t = setup()
    t.recorder.start(start)
    t.pair(AT)
    t.recorder.start(start)
    const stopping = t.recorder.stop()
    t.recorder.start(start)
    t.pair(AT + 100)
    await stopping
    await t.recorder.stop()
    const list = await t.storage.list()
    expect(list.map(m => m.rows)).toEqual([1, 1])
    expect(new Set(list.map(m => m.filename)).size).toBe(2)
  })

  it('falha ao salvar para a gravação e mantém o que foi salvo', async () => {
    const t = setup()
    t.recorder.start(start)
    t.pair(AT)
    await vi.advanceTimersByTimeAsync(FLUSH_MS)
    t.storage.failAppend = true
    t.pair(AT + 100)
    await vi.advanceTimersByTimeAsync(FLUSH_MS)
    expect(t.snapshot()).toMatchObject({ state: 'idle', activeId: null, error: 'save' })
    expect(await t.only()).toMatchObject({ rows: 1, closed: true })
    t.recorder.start(start)
    expect(t.snapshot().error).toBeNull()
  })

  it('avisa quando a escrita não termina, sem parar, e limpa o aviso quando ela volta', async () => {
    const t = setup()
    let unblock!: () => void
    const blocked = new Promise<void>(resolve => { unblock = resolve })
    const append = t.storage.append
    t.storage.append = async (meta, chunk) => { await blocked; return append(meta, chunk) }
    t.recorder.start(start)
    t.pair(AT)
    await vi.advanceTimersByTimeAsync(FLUSH_MS + STUCK_MS)
    expect(t.snapshot()).toMatchObject({ state: 'recording', error: 'stuck' })
    t.pair(AT + 100)
    unblock()
    await t.recorder.stop()
    expect(t.snapshot().error).toBeNull()
    expect(await t.only()).toMatchObject({ rows: 2, closed: true })
  })

  it('solta a gravação quando não consegue fechá-la', async () => {
    const t = setup()
    const release = vi.fn()
    t.storage.release = release
    t.recorder.start(start)
    t.pair(AT)
    await vi.advanceTimersByTimeAsync(FLUSH_MS)
    const { id } = await t.only()
    t.storage.save = async () => { throw new Error('cheio') }
    await t.recorder.stop()
    expect(release).toHaveBeenCalledWith(id)
  })
})
