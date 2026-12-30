import { create } from 'zustand'
import { createBridgeClient, INITIAL_SNAPSHOT, type BridgeClient, type BridgeSnapshot } from '@/live/bridgeClient'
import { now } from '@/live/dashboard/clock'
import { liveFeed } from '@/live/dashboard/liveFeed'
import type { PairReply } from '@/live/ecuView'
import type { EnginePhase } from '@/live/master/phase'
import { createMasterSession, STOP_SETTLE_MS } from '@/live/master/session'
import { readMap, type Progress } from '@/live/master/readMap'
import type { ParsedMapFile, TableId } from '@/types/map'
import { BRIDGE_URL, type PairRequestEvent } from '@/live/protocol'
import { webSocketTransport, type TransportFactory } from '@/live/transport'
import { createScreenWakeLock } from '@/live/wakeLock'
import { useRecordingStore } from '@/store/recordingStore'
import { useTelemetryStore } from '@/store/telemetryStore'

interface LiveState extends BridgeSnapshot {
  simulating: boolean
  /** O usuário cancelou as tentativas: entrar de novo numa tela não as recomeça. */
  cancelled: boolean
  wakeLockSupported: boolean
  pairReply: PairReply | null
}
interface LiveActions {
  /** Entrada na tela ECU ou nos Painéis: só elas abrem a conexão sozinhas. */
  enter(): void
  start(): void
  cancel(): void
  startSimulator(): Promise<void>
  stopSimulator(): void
  scan(): void
  connect(address: string): void
  disconnect(): void
  forget(): void
  replyPairing(accept: boolean, pin?: string): void
  readPhase(): void
  readMap(tables: TableId[], onProgress: Progress): Promise<ParsedMapFile>
  invertPhase(target: EnginePhase): void
}

const wakeLock = createScreenWakeLock(
  typeof navigator === 'undefined' ? {} : navigator,
  typeof document === 'undefined' ? { visibilityState: 'hidden', addEventListener: () => {} } : document,
)

const CONNECT_TIMEOUT_MS = 10_000

// O cliente vive fora do React: a conexão sobrevive à troca de seção.
let client: BridgeClient

const master = createMasterSession({
  send:     data => client.send(data),
  onFrame:  (frame, line) => {
    useTelemetryStore.setState(t => ({ values: { ...t.values, ...frame } }))
    // Durante o handshake os widgets não mostram nada.
    if (useTelemetryStore.getState().phase !== 'streaming') return
    liveFeed.push(frame, now())
    useRecordingStore.getState().onFrame(line, useLiveStore.getState().simulating)
  },
  onStatus: status => {
    useTelemetryStore.setState(status)
    if (status.phase !== 'streaming') liveFeed.clear()
    if (status.phase !== 'streaming' || status.noData) useRecordingStore.getState().onGap()
  },
  onPhase:  engine => useTelemetryStore.setState({ engine }),
})

export const useLiveStore = create<LiveState & LiveActions>()((set, get) => {
  let unsubscribe = () => {}
  let connected = false
  /** A recusa foi do usuário: o `pairing_rejected` que volta não é um erro a mostrar. */
  let refused = false

  const requestKey = (r: PairRequestEvent | null) => r && `${r.kind}-${r.address}-${r.code ?? ''}`

  function followMaster(snapshot: BridgeSnapshot) {
    const now = snapshot.link === 'open' && snapshot.bridge?.state === 'connected'
    if (now === connected) return
    connected = now
    if (now) master.start()
    else master.end()
  }

  // Os valores só somem por vontade do usuário: numa queda, os últimos continuam na tela.
  const clearValues = () => {
    useTelemetryStore.setState({ values: null })
    liveFeed.clear()
  }

  /** Com a Master conectada, manda parar a transmissão antes de a ponte soltar o Bluetooth. */
  function leaveMaster(leave: () => void) {
    useRecordingStore.getState().onVoluntaryEnd()
    clearValues()
    if (!connected) return leave()
    master.halt()
    setTimeout(leave, STOP_SETTLE_MS)
  }

  function onSnapshot(snapshot: BridgeSnapshot) {
    if (snapshot.link === 'connecting' || snapshot.link === 'open') void wakeLock.enable()
    else void wakeLock.disable()
    // O pedido é reenviado a cada `get_state`: só um pedido diferente (ou outro estado) pede resposta de novo.
    const answered = snapshot.bridge?.state === 'pairing' && requestKey(snapshot.pairing) === requestKey(get()?.pairing ?? null)
    set({
      ...snapshot,
      errorCode: refused && snapshot.errorCode === 'pairing_rejected' ? null : snapshot.errorCode,
      pairReply: answered ? get()?.pairReply ?? null : null,
    })
    followMaster(snapshot)
  }

  function use(factory: TransportFactory, simulating: boolean) {
    useRecordingStore.getState().onVoluntaryEnd()
    unsubscribe()
    client?.cancel()
    client = createBridgeClient(factory)
    const offSnapshot = client.subscribe(onSnapshot)
    const offData = client.onData(master.feed)
    unsubscribe = () => { offSnapshot(); offData() }
    clearValues()
    refused = false
    onSnapshot(client.getSnapshot())
    set({ simulating })
  }

  const switchToBridge = () => use(webSocketTransport(BRIDGE_URL), false)
  switchToBridge()

  /** Abre a conexão se preciso e espera a transmissão; falha quando falta uma ação na tela ECU. */
  function waitForStreaming(): Promise<void> {
    const ready = () => useTelemetryStore.getState().phase === 'streaming' && !useTelemetryStore.getState().noData
    if (ready()) return Promise.resolve()
    if (get().link === 'off') get().start()
    return new Promise((resolve, reject) => {
      const offs: (() => void)[] = []
      const finish = (error?: string) => {
        clearTimeout(timer)
        offs.forEach(off => off())
        if (error) reject(new Error(error))
        else resolve()
      }
      const timer = setTimeout(() => finish('Sem resposta da ECU. Confira a conexão na tela ECU.'), CONNECT_TIMEOUT_MS)
      const check = () => {
        const { link, bridge } = get()
        if (ready()) finish()
        else if (link === 'replaced' || link === 'incompatible') finish('A ponte não está disponível. Confira a tela ECU.')
        else if (bridge && ['idle', 'scanning', 'pairing'].includes(bridge.state)) {
          finish('Nenhuma Master conectada. Conecte na tela ECU e tente de novo.')
        }
      }
      offs.push(useLiveStore.subscribe(check), useTelemetryStore.subscribe(check))
      check()
    })
  }

  return {
    ...INITIAL_SNAPSHOT,
    simulating: false,
    cancelled: false,
    pairReply: null,
    wakeLockSupported: wakeLock.supported,

    enter() {
      if (get().link === 'off' && !get().cancelled) client.start()
    },
    start() {
      useRecordingStore.getState().allowAuto()
      set({ cancelled: false })
      client.start()
    },
    cancel() {
      useRecordingStore.getState().onVoluntaryEnd()
      set({ cancelled: true })
      client.cancel()
    },
    async startSimulator() {
      // Carregado só quando pedido: o log de demonstração pesa no pacote (entra no precache).
      const { simulatorTransport } = await import('@/live/simulator/simulatorTransport')
      use(simulatorTransport(), true)
      set({ cancelled: false })
      client.start()
    },
    // Sem tentar a ponte real: quem sai do simulador fica desconectado até pedir (ou entrar de novo numa tela).
    stopSimulator() {
      switchToBridge()
      set({ cancelled: false })
    },
    scan:         () => { refused = false; client.scan() },
    connect:      (address) => {
      refused = false
      useRecordingStore.getState().allowAuto()
      client.connect(address)
    },
    disconnect:   () => leaveMaster(() => client.disconnect()),
    forget:       () => leaveMaster(() => client.forget()),
    replyPairing(accept, pin) {
      refused = !accept
      client.replyPairing(accept, pin)
      set({ pairReply: accept ? 'accepted' : 'refused' })
    },
    readPhase:    () => master.readPhase(),
    async readMap(tables, onProgress) {
      await waitForStreaming()
      return master.exchange(ask => readMap(ask, tables, onProgress))
    },
    invertPhase:  (target) => master.invertPhase(target),
  }
})

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') client.checkNow()
  })
}
