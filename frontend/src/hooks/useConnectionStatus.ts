import { useEffect, useState } from 'react'
import { bytesPerSecond, connectionState, linkRows, statusLabel } from '@/live/status'
import { useLiveStore } from '@/store/liveStore'
import { useTelemetryStore } from '@/store/telemetryStore'

/** Estado da conexão para qualquer tela: rótulo, indicador e o aparelho conectado. */
export function useConnectionStatus() {
  const link   = useLiveStore(s => s.link)
  const bridge = useLiveStore(s => s.bridge)
  const mode   = useLiveStore(s => s.mode)
  const remembered = useLiveStore(s => s.remembered)
  const phase  = useTelemetryStore(s => s.phase)
  const noData = useTelemetryStore(s => s.noData)
  const ecu    = useTelemetryStore(s => s.ecu)

  const label = statusLabel({ link, bridge }, { phase, noData, ecu })
  const connected = link === 'open' && bridge?.state === 'connected'
  return {
    state:     connectionState(label),
    text:      label?.text ?? (mode === 'serial' ? 'Sem Master' : 'Sem ponte'),
    rows:      linkRows({ link, bridge, remembered }, { phase, noData, ecu }, mode),
    connected,
    device:    connected ? bridge.device?.name || bridge.device?.address : undefined,
  }
}

const RATE_INTERVAL_MS = 1000

/** Taxa de recebimento, medida sobre o total a cada segundo: cai a zero quando os dados param. */
export function useByteRate(): number {
  const [rate, setRate] = useState(0)
  useEffect(() => {
    let bytes = useLiveStore.getState().bytesReceived
    let at = performance.now()
    const timer = setInterval(() => {
      const current = useLiveStore.getState().bytesReceived
      const now = performance.now()
      setRate(bytesPerSecond(bytes, current, now - at))
      bytes = current
      at = now
    }, RATE_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [])
  return rate
}
