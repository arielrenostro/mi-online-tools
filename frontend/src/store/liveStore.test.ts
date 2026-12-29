import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLiveStore } from './liveStore'
import { SIM_MASTER, SIM_STEP_MS } from '@/live/simulator/simulatorTransport'

const sockets: string[] = []
class FakeSocket {
  static OPEN = 1
  readyState = 0
  constructor(url: string) { sockets.push(url) }
  send() {}
  close() {}
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
  sockets.length = 0
})
afterEach(() => {
  useLiveStore.getState().cancel()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const s = () => useLiveStore.getState()

describe('liveStore', () => {
  it('não abre conexão antes de entrar na seção, e entrar de novo não abre outra', () => {
    expect(sockets).toHaveLength(0)
    expect(s().link).toBe('off')
    s().enter()
    s().enter()
    expect(sockets).toEqual(['wss://192.168.4.1/ws'])
    expect(s().link).toBe('connecting')
  })

  it('usa o simulador e lista os dispositivos, o mais forte primeiro', async () => {
    await s().startSimulator()
    vi.advanceTimersByTime(100)
    expect(s()).toMatchObject({ simulating: true, link: 'open' })
    s().scan()
    vi.advanceTimersByTime(SIM_STEP_MS * 5)
    expect(s().devices[0].address).toBe(SIM_MASTER.address)
    expect(s().searched).toBe(true)
    s().stopSimulator()
    expect(s()).toMatchObject({ simulating: false, devices: [] })
  })
})
