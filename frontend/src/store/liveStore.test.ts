import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLiveStore } from './liveStore'
import { useTelemetryStore } from './telemetryStore'
import { SIM_MASTER, SIM_PIN, SIM_STEP_MS } from '@/live/simulator/simulatorTransport'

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

  const t = () => useTelemetryStore.getState()

  async function connectSimulator() {
    await s().startSimulator()
    vi.advanceTimersByTime(100)
    s().connect(SIM_MASTER.address)
    vi.advanceTimersByTime(SIM_STEP_MS * 2)
    s().replyPairing(true, SIM_PIN)
    vi.advanceTimersByTime(SIM_STEP_MS * 3)
  }

  it('recebe os valores da Master e, ao desconectar, envia #D00 antes e limpa', async () => {
    await connectSimulator()
    expect(t()).toMatchObject({ phase: 'streaming', noData: false, ecu: 'ME7.4.4' })
    expect(t().values).toHaveProperty('RPM')
    expect(t().values).toHaveProperty('CLT')
    expect(t().extremes).toHaveProperty('RPM')

    s().disconnect()
    expect(t()).toMatchObject({ phase: 'stopping', values: null, extremes: {} })
    expect(s().bridge?.state).toBe('connected')
    vi.advanceTimersByTime(SIM_STEP_MS * 3)
    expect(s().bridge?.state).toBe('idle')
    expect(t()).toMatchObject({ phase: 'idle', values: null })
  })

  it('mantém os valores ao cancelar e limpa ao sair do simulador', async () => {
    await connectSimulator()
    s().cancel()
    expect(t().phase).toBe('idle')
    expect(t().values).not.toBeNull()
    expect(t().extremes).toHaveProperty('RPM')
    s().stopSimulator()
    expect(t()).toMatchObject({ values: null, extremes: {} })
  })

  it('lê a fase ao conectar, inverte no simulador e a esquece ao desconectar', async () => {
    await connectSimulator()
    expect(t().engine).toEqual({ value: 0, activity: 'idle', message: null })
    s().invertPhase(1)
    vi.advanceTimersByTime(500)
    expect(t().engine).toMatchObject({ value: 1, activity: 'idle', message: 'Fase aplicada (não gravada na memória)' })
    s().readPhase()
    vi.advanceTimersByTime(500)
    expect(t().engine.value).toBe(1)
    s().disconnect()
    expect(t().engine.value).toBeNull()
  })

  it('ao esquecer a Master, limpa mínimos e máximos', async () => {
    await connectSimulator()
    s().forget()
    expect(t()).toMatchObject({ values: null, extremes: {} })
  })
})
