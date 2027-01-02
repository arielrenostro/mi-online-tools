import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CONNECTION_KEY, useLiveStore } from './liveStore'

const sockets: string[] = []
class FakeSocket {
  static OPEN = 1
  readyState = 0
  constructor(url: string) { sockets.push(url) }
  send() {}
  close() {}
}
const storage = new Map<string, string>()
const port = {
  readable: null, writable: null,
  open: vi.fn(() => new Promise<void>(() => {})),
  close: async () => {},
  getInfo: () => ({ bluetoothServiceClassId: 'spp' }),
}
const serial = { getPorts: async () => [port], requestPort: async () => port }

beforeEach(() => {
  storage.clear()
  sockets.length = 0
  vi.stubGlobal('localStorage', {
    getItem:    (k: string) => storage.get(k) ?? null,
    setItem:    (k: string, v: string) => { storage.set(k, v) },
    removeItem: (k: string) => { storage.delete(k) },
  })
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.stubGlobal('navigator', { serial })
  vi.useFakeTimers()
  port.open.mockClear()
})
afterEach(async () => {
  s().stopSimulator()
  s().setMode('bridge')
  s().cancel()
  await vi.advanceTimersByTimeAsync(0)
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const s = () => useLiveStore.getState()
const tick = () => vi.advanceTimersByTimeAsync(0)

describe('liveStore no modo Serial', () => {
  it('o padrão é a ponte', () => {
    expect(s().mode).toBe('bridge')
  })

  it('trocar para Serial salva a escolha e não conecta sozinho, nem ao entrar de novo', async () => {
    s().setMode('serial')
    await tick()
    s().enter()
    await tick()
    expect(s()).toMatchObject({ mode: 'serial', link: 'off', remembered: true })
    expect(port.open).not.toHaveBeenCalled()
  })

  it('"Conectar" abre a porta autorizada, sem abrir a ponte', async () => {
    s().setMode('serial')
    s().start()
    await tick()
    expect(storage.get(CONNECTION_KEY)).toContain('serial')
    expect(s()).toMatchObject({ mode: 'serial', link: 'open' })
    expect(s().bridge?.state).toBe('connecting')
    expect(port.open).toHaveBeenCalledWith({ baudRate: 115200 })
    expect(sockets).toHaveLength(0)
  })

  it('desconectar não é desfeito ao entrar de novo na tela', async () => {
    s().setMode('serial')
    s().start()
    await tick()
    s().disconnect()
    await tick()
    s().enter()
    await tick()
    expect(s()).toMatchObject({ link: 'off', cancelled: true })
  })

  it('o simulador imita a ponte, e sair dele volta ao modo Serial desconectado', async () => {
    s().setMode('serial')
    await tick()
    await s().startSimulator()
    expect(s()).toMatchObject({ mode: 'bridge', simulating: true })
    s().stopSimulator()
    await tick()
    expect(s()).toMatchObject({ mode: 'serial', simulating: false, link: 'off' })
  })

  it('sem Web Serial, a escolha salva vale como ponte', () => {
    vi.stubGlobal('navigator', {})
    s().setMode('serial')
    expect(s().mode).toBe('bridge')
  })
})
