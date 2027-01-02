import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BRIDGE_USED_KEY, SIMULATOR_KEY, useLiveStore } from './liveStore'
import { PING_INTERVAL_MS } from '@/live/bridgeClient'
import { useTelemetryStore } from './telemetryStore'
import { useRecordingStore } from './recordingStore'
import { liveFeed } from '@/live/dashboard/liveFeed'
import { SIM_MASTER, SIM_PIN, SIM_STEP_MS } from '@/live/simulator/simulatorTransport'

const sockets: string[] = []
class FakeSocket {
  static OPEN = 1
  readyState = 0
  constructor(url: string) { sockets.push(url) }
  send() {}
  close() {}
}

const storage = new Map<string, string>()

beforeEach(() => {
  storage.clear()
  vi.stubGlobal('localStorage', {
    getItem:    (k: string) => storage.get(k) ?? null,
    setItem:    (k: string, v: string) => { storage.set(k, v) },
    removeItem: (k: string) => { storage.delete(k) },
  })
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
  it('quem nunca conectou na ponte não é conectado sozinho', () => {
    s().enter()
    expect(sockets).toHaveLength(0)
    expect(s().link).toBe('off')
    s().start()
    expect(sockets).toHaveLength(1)
  })

  it('não abre conexão antes de entrar na seção, e entrar de novo não abre outra', () => {
    storage.set(BRIDGE_USED_KEY, 'true')
    useLiveStore.setState({ cancelled: false }) // o teste anterior terminou cancelando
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

  it('uma conexão pedida pelo usuário libera o automático depois de "Parar"', async () => {
    const allow = vi.spyOn(useRecordingStore.getState(), 'allowAuto')
    useRecordingStore.setState({ allowAuto: allow as never })
    await s().startSimulator()
    vi.advanceTimersByTime(100)
    allow.mockClear()
    s().connect(SIM_MASTER.address)
    expect(allow).toHaveBeenCalledTimes(1)
    s().start()
    expect(allow).toHaveBeenCalledTimes(2)
  })

  async function connectSimulator() {
    await s().startSimulator()
    vi.advanceTimersByTime(100)
    s().connect(SIM_MASTER.address)
    vi.advanceTimersByTime(SIM_STEP_MS * 2)
    s().replyPairing(true, SIM_PIN)
    // A leitura da fase para a transmissão e a retoma: as promessas precisam andar junto.
    await vi.advanceTimersByTimeAsync(SIM_STEP_MS * 3)
  }

  async function askPin() {
    await s().startSimulator()
    vi.advanceTimersByTime(100)
    s().connect(SIM_MASTER.address)
    vi.advanceTimersByTime(SIM_STEP_MS * 2)
  }

  it('marca a resposta de pareamento, mesmo com o pedido reenviado, até o estado mudar', async () => {
    await askPin()
    s().replyPairing(true, SIM_PIN)
    expect(s().pairReply).toBe('accepted')
    vi.advanceTimersByTime(SIM_STEP_MS * 3)
    expect(s()).toMatchObject({ pairReply: null })
    expect(s().bridge?.state).toBe('connected')
  })

  it('mantém a marca quando o get_state reenvia o mesmo pedido', async () => {
    await askPin()
    const first = s().pairing
    useLiveStore.setState({ pairReply: 'accepted' })
    vi.advanceTimersByTime(PING_INTERVAL_MS + 100)
    expect(s().pairing).not.toBe(first)
    expect(s().pairReply).toBe('accepted')
  })

  it('recusar não vira erro; um PIN errado vira', async () => {
    await askPin()
    s().replyPairing(false)
    expect(s().pairReply).toBe('refused')
    vi.advanceTimersByTime(SIM_STEP_MS)
    expect(s()).toMatchObject({ errorCode: null, pairReply: null })
    expect(s().bridge?.state).toBe('idle')

    s().connect(SIM_MASTER.address)
    vi.advanceTimersByTime(SIM_STEP_MS * 2)
    s().replyPairing(true, '0000')
    vi.advanceTimersByTime(SIM_STEP_MS)
    expect(s().errorCode).toBe('pairing_failed')
  })

  it('sair do simulador não abre a ponte; entrar de novo na tela abre', async () => {
    await s().startSimulator()
    s().stopSimulator()
    expect(s()).toMatchObject({ simulating: false, link: 'off' })
    expect(sockets).toHaveLength(0)
    expect(storage.has(BRIDGE_USED_KEY)).toBe(false) // o simulador não conta como uso da ponte
    storage.set(BRIDGE_USED_KEY, 'true')
    s().enter()
    expect(sockets).toHaveLength(1)
  })

  it('recebe os valores da Master e, ao desconectar, envia #D00 antes e limpa', async () => {
    await connectSimulator()
    expect(t()).toMatchObject({ phase: 'streaming', noData: false, ecu: 'ME7.4.4' })
    expect(t().values).toHaveProperty('RPM')
    expect(t().values).toHaveProperty('CLT')

    s().disconnect()
    expect(t()).toMatchObject({ phase: 'stopping', values: null })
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
    s().stopSimulator()
    expect(t()).toMatchObject({ values: null })
  })

  it('lê a fase ao conectar, inverte no simulador e a esquece ao desconectar', async () => {
    await connectSimulator()
    expect(t().engine).toEqual({ value: 0, activity: 'idle', message: null })
    s().invertPhase(1)
    await vi.advanceTimersByTimeAsync(500)
    expect(t().engine).toMatchObject({ value: 1, activity: 'idle', message: 'Fase aplicada (não gravada na memória)' })
    s().readPhase()
    await vi.advanceTimersByTimeAsync(500)
    expect(t().engine.value).toBe(1)
    s().disconnect()
    expect(t().engine.value).toBeNull()
  })

  it.each([[true, '#D06'], [false, '#D05']])('malha (abrir: %s) envia %s e o eco é o resultado', async (open, command) => {
    await connectSimulator()
    const sent = vi.spyOn(TextEncoder.prototype, 'encode')
    const done = s().setLambdaLoop(open)
    expect(s().lambdaSending).toBe(true)
    await vi.advanceTimersByTimeAsync(500)
    expect(await done).toBe(true)
    expect(s().lambdaSending).toBe(false)
    const lines = sent.mock.calls.map(c => c[0])
    expect(lines).toContain(`${command}\n`)
    expect(lines).not.toContain('#D04\n')
    sent.mockRestore()
  })

  it('malha sem a Master transmitindo é recusada e não fica "enviando"', async () => {
    await expect(s().setLambdaLoop(true)).rejects.toThrow()
    expect(s().lambdaSending).toBe(false)
  })

  it('ao esquecer a Master, limpa os valores e a fonte dos widgets', async () => {
    await connectSimulator()
    s().forget()
    expect(t()).toMatchObject({ values: null })
    expect(liveFeed.extremes()).toEqual({})
  })

  it('a fonte dos widgets é zerada quando os dados param; a lista mantém os valores', async () => {
    await connectSimulator()
    expect(liveFeed.values()).toHaveProperty('RPM')
    s().cancel()
    expect(liveFeed.values()).toBeNull()
    expect(t().values).not.toBeNull()
  })
})

describe('simulador habilitado', () => {
  /** Um store novo sobre o mesmo armazenamento, como ao reabrir o app. */
  async function reopen() {
    useLiveStore.getState().cancel()
    sockets.length = 0
    vi.resetModules()
    return {
      live:      (await import('./liveStore')).useLiveStore,
      telemetry: (await import('./telemetryStore')).useTelemetryStore,
    }
  }

  async function expectConnected({ live, telemetry }: Awaited<ReturnType<typeof reopen>>) {
    await vi.advanceTimersByTimeAsync(SIM_STEP_MS * 3)
    expect(live.getState()).toMatchObject({ simulating: true, link: 'open' })
    expect(live.getState().bridge?.state).toBe('connected')
    expect(telemetry.getState().phase).toBe('streaming')
    live.getState().cancel()
  }

  it('pulando para conectado, o handshake chega à transmissão sem outra ação', async () => {
    await s().startSimulator({ connected: true })
    await expectConnected({ live: useLiveStore, telemetry: useTelemetryStore })
  })

  it.each([false, true])('volta conectado ao reabrir (connected: %s)', async (connected) => {
    await s().startSimulator({ connected })
    const app = await reopen()
    await app.live.getState().restoreSimulator()
    await expectConnected(app)
    expect(sockets).toEqual([])
  })

  it('não volta depois de sair', async () => {
    await s().startSimulator()
    s().stopSimulator()
    const app = await reopen()
    await app.live.getState().restoreSimulator()
    expect(app.live.getState()).toMatchObject({ simulating: false, link: 'off' })
  })

  it.each(['lixo', '{"enabled":"sim"}', 'null'])('ignora o valor salvo inválido %s', async (value) => {
    storage.set(SIMULATOR_KEY, value)
    const app = await reopen()
    await app.live.getState().restoreSimulator()
    expect(app.live.getState().simulating).toBe(false)
  })

  it('entrar na tela ou pedir conexão antes de restaurar não abre a ponte real', async () => {
    storage.set(SIMULATOR_KEY, '{"enabled":true}')
    const app = await reopen()
    app.live.getState().enter()
    const restoring = app.live.getState().restoreSimulator()
    app.live.getState().enter()
    app.live.getState().start()
    await restoring
    expect(sockets).toEqual([])
    await expectConnected(app)
  })

  it('sair enquanto o simulador carrega não o liga', async () => {
    const starting = s().startSimulator()
    s().stopSimulator()
    await starting
    expect(s().simulating).toBe(false)
    expect(storage.has(SIMULATOR_KEY)).toBe(false)
  })
})
