import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CHOOSE_ERROR, OPEN_ERROR, createSerialClient } from './serialClient'
import { RETRY_DELAY_MS, SILENCE_TIMEOUT_MS } from './bridgeClient'
import type { SerialLike, SerialPortLike } from './webSerial'

class FakePort implements SerialPortLike {
  readable: ReadableStream<Uint8Array> | null = null
  writable: WritableStream<Uint8Array> | null = null
  log: string[] = []
  fail = false
  forgotten = false
  private input!: ReadableStreamDefaultController<Uint8Array>

  async open() {
    this.log.push('open')
    if (this.fail) throw new Error('fora de alcance')
    this.readable = new ReadableStream({ start: c => { this.input = c } })
    this.writable = new WritableStream({ write: data => { this.log.push(new TextDecoder().decode(data).trim()) } })
  }
  async close() { this.log.push('close') }
  async forget() { this.forgotten = true }
  bluetooth = true
  getInfo() { return this.bluetooth ? { bluetoothServiceClassId: 'spp' } : {} }
  receive(text: string) { this.input.enqueue(new TextEncoder().encode(text)) }
  drop() { this.input.error(new Error('caiu')) }
}

function fakeSerial(ports: FakePort[], picked?: FakePort): SerialLike {
  return {
    getPorts: async () => ports.filter(p => !p.forgotten),
    requestPort: async () => {
      if (!picked) throw Object.assign(new Error('fechou'), { name: 'NotFoundError' })
      if (!ports.includes(picked)) ports.push(picked)
      return picked
    },
  }
}

const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms)
const notify = vi.fn()
const state = (client: ReturnType<typeof createSerialClient>) => client.getSnapshot().bridge?.state

beforeEach(() => { vi.useFakeTimers(); notify.mockClear() })
afterEach(() => vi.useRealTimers())

describe('serialClient', () => {
  it('sem Master lembrada, conectar não faz nada', async () => {
    const client = createSerialClient(fakeSerial([]), notify)
    client.start()
    await tick()
    expect(client.getSnapshot()).toMatchObject({ link: 'off' })
  })

  it('porta COM comum só vale com "todas as portas"', async () => {
    const com = Object.assign(new FakePort(), { bluetooth: false })
    let all = false
    const client = createSerialClient(fakeSerial([com]), notify, () => all)
    client.start()
    await tick()
    expect(client.getSnapshot()).toMatchObject({ link: 'off', remembered: false })
    all = true
    client.refresh()
    await tick()
    expect(client.getSnapshot().remembered).toBe(true)
    client.start()
    await tick()
    expect(state(client)).toBe('connected')
  })

  it('escolhe, conecta, recebe e esquece as outras', async () => {
    const old = new FakePort()
    const port = new FakePort()
    const client = createSerialClient(fakeSerial([old], port), notify)
    const received: string[] = []
    client.onData(d => received.push(new TextDecoder().decode(d)))
    await client.choose()
    await tick()
    expect(state(client)).toBe('connected')
    expect(old.forgotten).toBe(true)
    port.receive('#D50;ME7.4.4\n')
    await tick()
    expect(received).toEqual(['#D50;ME7.4.4\n'])
    expect(client.getSnapshot()).toMatchObject({ bytesReceived: 13 })
  })

  it('fechar o seletor não é erro', async () => {
    const client = createSerialClient(fakeSerial([]), notify)
    await client.choose()
    expect(client.getSnapshot().link).toBe('off')
    expect(notify).not.toHaveBeenCalled()
  })

  it('avisa quando o seletor falha', async () => {
    const serial = { getPorts: async () => [], requestPort: async () => { throw new Error('bloqueado') } }
    await createSerialClient(serial, notify).choose()
    expect(notify).toHaveBeenCalledWith(CHOOSE_ERROR)
  })

  it('tenta de novo até abrir, avisando uma vez só', async () => {
    const port = new FakePort()
    port.fail = true
    const client = createSerialClient(fakeSerial([port]), notify)
    client.start()
    await tick(RETRY_DELAY_MS * 3)
    expect(state(client)).toBe('reconnecting')
    expect(notify.mock.calls).toEqual([[OPEN_ERROR]])
    port.fail = false
    await tick(RETRY_DELAY_MS)
    expect(state(client)).toBe('connected')
  })

  it('reabre depois de uma queda', async () => {
    const port = new FakePort()
    const client = createSerialClient(fakeSerial([port]), notify)
    client.start()
    await tick()
    port.drop()
    await tick()
    expect(state(client)).toBe('reconnecting')
    await tick(RETRY_DELAY_MS)
    expect(state(client)).toBe('connected')
    expect(port.log).toEqual(['open', 'close', 'open'])
  })

  it('porta muda por 8 s é fechada e reaberta', async () => {
    const port = new FakePort()
    const client = createSerialClient(fakeSerial([port]), notify)
    client.start()
    await tick()
    await tick(SILENCE_TIMEOUT_MS - 1)
    expect(state(client)).toBe('connected')
    await tick(1)
    expect(state(client)).toBe('reconnecting')
    await tick(RETRY_DELAY_MS)
    expect(port.log).toEqual(['open', 'close', 'open'])
  })

  it('escreve o #D00 antes de fechar e não reabre', async () => {
    const port = new FakePort()
    const client = createSerialClient(fakeSerial([port]), notify)
    client.start()
    await tick()
    client.send(new TextEncoder().encode('#D00\n'))
    client.disconnect()
    await tick(RETRY_DELAY_MS * 2)
    expect(port.log).toEqual(['open', '#D00', 'close'])
    expect(client.getSnapshot()).toMatchObject({ link: 'off', remembered: true })
  })

  it('cancelar enquanto a porta abre fecha assim que abrir', async () => {
    const port = new FakePort()
    let finish!: () => void
    const opened = port.open.bind(port)
    port.open = async () => { await new Promise<void>(done => { finish = done }); await opened() }
    const client = createSerialClient(fakeSerial([port]), notify)
    client.start()
    await tick()
    client.cancel()
    finish()
    await tick(RETRY_DELAY_MS)
    expect(port.log).toEqual(['open', 'close'])
    expect(client.getSnapshot().link).toBe('off')
  })

  it('esquecer fecha e apaga a permissão', async () => {
    const port = new FakePort()
    const client = createSerialClient(fakeSerial([port]), notify)
    client.start()
    await tick()
    client.forget()
    await tick()
    expect(port).toMatchObject({ forgotten: true })
    expect(client.getSnapshot()).toMatchObject({ link: 'off', remembered: false })
  })
})
