import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useEcuReadStore } from './ecuReadStore'
import { useEcuWriteStore } from './ecuWriteStore'
import { useToastStore, type Toast } from './toastStore'
import { useLiveStore } from './liveStore'
import { useMapStore } from './mapStore'
import { SIM_MASTER, SIM_PIN, SIM_STEP_MS } from '@/live/simulator/simulatorTransport'

vi.mock('@/persistence/mapPersistence', () => ({
  saveMap: vi.fn(), clearMap: vi.fn(), updateEditableCells: vi.fn(), updateIgnitionCells: vi.fn(), updateLambdaCells: vi.fn(),
}))

class FakeSocket { static OPEN = 1; readyState = 0; send() {} close() {} }

describe('ler da ECU no simulador', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('WebSocket', FakeSocket); void useMapStore.getState().clear(); useToastStore.setState({ toasts: [] }) })
  afterEach(() => { useLiveStore.getState().cancel(); vi.unstubAllGlobals(); vi.useRealTimers() })

  async function connect() {
    const live = useLiveStore.getState()
    await live.startSimulator()
    vi.advanceTimersByTime(100)
    live.connect(SIM_MASTER.address)
    vi.advanceTimersByTime(SIM_STEP_MS * 2)
    live.replyPairing(true, SIM_PIN)
    await vi.advanceTimersByTimeAsync(SIM_STEP_MS * 3)
  }

  // Os toasts de info somem sozinhos: guarda cada um quando aparece.
  let shown: Toast[] = []
  useToastStore.subscribe(s => { shown.push(...s.toasts.filter(t => !shown.includes(t))) })
  beforeEach(() => { shown = [] })
  const toasts = (tone: 'info' | 'error') => shown.filter(t => t.tone === tone).map(t => t.message)

  async function run(action: () => Promise<unknown>) {
    const done = action()
    await vi.advanceTimersByTimeAsync(10_000)
    await done
  }

  it('lê a VE em 18 linhas só para a referência ECU', async () => {
    await connect()
    const totals: number[] = []
    const off = useEcuReadStore.subscribe(s => { if (s.progress) totals.push(s.progress.done) })
    await run(() => useEcuReadStore.getState().read(['ve']))
    off()
    expect(Math.max(...totals)).toBe(18)
    expect(toasts('error')).toEqual([])
    expect(useMapStore.getState().ecuMap?.origins.ve?.kind).toBe('ecu')
    expect(useMapStore.getState().editableMap).toBeNull()
  })

  it('copiar tudo: lê e substitui a edição', async () => {
    await connect()
    await run(() => useEcuReadStore.getState().readAndCopy())
    const s = useMapStore.getState()
    expect([s.editableMap, s.editableIgnitionMap, s.editableLambdaMap].map(m => m?.length)).toEqual([16, 16, 16])
    expect(toasts('info').join()).toContain('copiado')
  })

  it('copiar tudo com leitura incompleta não muda a edição', async () => {
    await connect()
    const readMap = useLiveStore.getState().readMap
    useLiveStore.setState({
      readMap: async (tables, onProgress) => {
        const file = await readMap(tables, onProgress)
        const { ignition: _, ...rest } = file.tables
        return { ...file, tables: rest, incomplete: ['ignition'] }
      },
    })
    try {
      await run(() => useEcuReadStore.getState().readAndCopy())
    } finally {
      useLiveStore.setState({ readMap })
    }
    expect(useMapStore.getState().editableMap).toBeNull()
    expect(useMapStore.getState().ecuMap?.cells).toHaveLength(16)
    expect(toasts('error').join()).toContain('A edição não mudou')
  })

  it('grava, salva na memória e lê de volta os mesmos valores', async () => {
    await connect()
    await run(() => useEcuReadStore.getState().readAndCopy())
    useMapStore.getState().updateCell(0, 0, 999)
    await run(() => useEcuWriteStore.getState().write(['ve']))
    expect(toasts('error')).toEqual([])
    expect(useMapStore.getState().ecuMap!.cells![0][0]).toBe(999)
    await run(() => useEcuWriteStore.getState().save())
    expect(toasts('info')).toContain('Memória da ECU salva.')

    useMapStore.setState({ ecuMap: null })
    await run(() => useEcuReadStore.getState().read(['ve']))
    expect(useMapStore.getState().ecuMap!.cells![0][0]).toBe(999)
  })
})
