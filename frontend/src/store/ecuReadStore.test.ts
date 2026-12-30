import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useEcuReadStore } from './ecuReadStore'
import { useLiveStore } from './liveStore'
import { useMapStore } from './mapStore'
import { SIM_MASTER, SIM_PIN, SIM_STEP_MS } from '@/live/simulator/simulatorTransport'

vi.mock('@/persistence/mapPersistence', () => ({
  saveMap: vi.fn(), clearMap: vi.fn(), updateEditableCells: vi.fn(), updateIgnitionCells: vi.fn(), updateLambdaCells: vi.fn(),
}))

class FakeSocket { static OPEN = 1; readyState = 0; send() {} close() {} }

describe('ler da ECU no simulador', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('WebSocket', FakeSocket) })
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

  it('lê a VE em 18 linhas e marca a origem ECU', async () => {
    await connect()
    const totals: number[] = []
    const off = useEcuReadStore.subscribe(s => { if (s.progress) totals.push(s.progress.done) })
    const reading = useEcuReadStore.getState().read(['ve'])
    await vi.advanceTimersByTimeAsync(2000)
    await reading
    off()
    expect(Math.max(...totals)).toBe(18)
    expect(useEcuReadStore.getState().error).toBeNull()
    expect(useMapStore.getState().originalMap?.origins.ve?.kind).toBe('ecu')
    expect(useMapStore.getState().editableMap).toHaveLength(16)
  })

  it('com edição na tabela lida, espera a escolha', async () => {
    await connect()
    useMapStore.getState().updateCell(0, 0, 999)
    const reading = useEcuReadStore.getState().read(['ve'])
    await vi.advanceTimersByTimeAsync(2000)
    await reading
    expect(useEcuReadStore.getState().pending?.source).toBe('ecu')
    expect(useMapStore.getState().editableMap![0][0]).toBe(999)
  })
})
