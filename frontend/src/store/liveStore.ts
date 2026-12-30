import { create } from 'zustand'
import { createBridgeClient, INITIAL_SNAPSHOT, type BridgeClient, type BridgeSnapshot } from '@/live/bridgeClient'
import { accumulateExtremes } from '@/live/master/extremes'
import type { EnginePhase } from '@/live/master/phase'
import { createMasterSession, STOP_SETTLE_MS } from '@/live/master/session'
import { BRIDGE_URL } from '@/live/protocol'
import { webSocketTransport, type TransportFactory } from '@/live/transport'
import { createScreenWakeLock } from '@/live/wakeLock'
import { useTelemetryStore } from '@/store/telemetryStore'

interface LiveState extends BridgeSnapshot {
  simulating: boolean
  /** O usuário cancelou as tentativas: entrar de novo numa tela não as recomeça. */
  cancelled: boolean
  wakeLockSupported: boolean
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
  invertPhase(target: EnginePhase): void
}

const wakeLock = createScreenWakeLock(
  typeof navigator === 'undefined' ? {} : navigator,
  typeof document === 'undefined' ? { visibilityState: 'hidden', addEventListener: () => {} } : document,
)

// O cliente vive fora do React: a conexão sobrevive à troca de seção.
let client: BridgeClient

const master = createMasterSession({
  send:     data => client.send(data),
  onFrame:  frame => useTelemetryStore.setState(t => ({
    values:   { ...t.values, ...frame },
    extremes: accumulateExtremes(t.extremes, frame),
  })),
  onStatus: status => useTelemetryStore.setState(status),
  onPhase:  engine => useTelemetryStore.setState({ engine }),
})

export const useLiveStore = create<LiveState & LiveActions>()((set, get) => {
  let unsubscribe = () => {}
  let connected = false

  function followMaster(snapshot: BridgeSnapshot) {
    const now = snapshot.link === 'open' && snapshot.bridge?.state === 'connected'
    if (now === connected) return
    connected = now
    if (now) master.start()
    else master.end()
  }

  // Os valores só somem por vontade do usuário: numa queda, os últimos continuam na tela.
  const clearValues = () => useTelemetryStore.setState({ values: null, extremes: {} })

  /** Com a Master conectada, manda parar a transmissão antes de a ponte soltar o Bluetooth. */
  function leaveMaster(leave: () => void) {
    clearValues()
    if (!connected) return leave()
    master.halt()
    setTimeout(leave, STOP_SETTLE_MS)
  }

  function onSnapshot(snapshot: BridgeSnapshot) {
    if (snapshot.link === 'connecting' || snapshot.link === 'open') void wakeLock.enable()
    else void wakeLock.disable()
    set(snapshot)
    followMaster(snapshot)
  }

  function use(factory: TransportFactory, simulating: boolean) {
    unsubscribe()
    client?.cancel()
    client = createBridgeClient(factory)
    const offSnapshot = client.subscribe(onSnapshot)
    const offData = client.onData(master.feed)
    unsubscribe = () => { offSnapshot(); offData() }
    clearValues()
    onSnapshot(client.getSnapshot())
    set({ simulating })
  }

  const switchToBridge = () => use(webSocketTransport(BRIDGE_URL), false)
  switchToBridge()

  return {
    ...INITIAL_SNAPSHOT,
    simulating: false,
    cancelled: false,
    wakeLockSupported: wakeLock.supported,

    enter() {
      if (get().link === 'off' && !get().cancelled) client.start()
    },
    start() {
      set({ cancelled: false })
      client.start()
    },
    cancel() {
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
    stopSimulator() {
      switchToBridge()
      set({ cancelled: false })
      client.start()
    },
    scan:         () => client.scan(),
    connect:      (address) => client.connect(address),
    disconnect:   () => leaveMaster(() => client.disconnect()),
    forget:       () => leaveMaster(() => client.forget()),
    replyPairing: (accept, pin) => client.replyPairing(accept, pin),
    readPhase:    () => master.readPhase(),
    invertPhase:  (target) => master.invertPhase(target),
  }
})

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') client.checkNow()
  })
}
