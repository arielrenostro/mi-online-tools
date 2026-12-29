import { useEffect, useState } from 'react'
import { bytesPerSecond, formatBytes, statusLabel, type StatusTone } from '@/live/status'
import { useLiveStore } from '@/store/liveStore'
import { useTelemetryStore } from '@/store/telemetryStore'

const DOT: Record<StatusTone, string> = { ok: 'bg-green-400', busy: 'bg-blue-400 animate-pulse', warn: 'bg-amber-400' }

const RATE_INTERVAL_MS = 1000

/** Taxa de recebimento, medida sobre o total a cada segundo: cai a zero quando os dados param. */
function useByteRate(): number {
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

/** Estado da conexão "Ao vivo" em todas as seções. Só informa: não é clicável. */
export function LiveStatusBar() {
  const link       = useLiveStore(s => s.link)
  const bridge     = useLiveStore(s => s.bridge)
  const simulating = useLiveStore(s => s.simulating)
  const bytes      = useLiveStore(s => s.bytesReceived)
  const phase      = useTelemetryStore(s => s.phase)
  const noData     = useTelemetryStore(s => s.noData)
  const ecu        = useTelemetryStore(s => s.ecu)
  const rate       = useByteRate()

  const label = statusLabel({ link, bridge }, { phase, noData, ecu })
  if (!label) return null

  const connected = link === 'open' && bridge?.state === 'connected'
  const device = connected ? bridge.device?.name || bridge.device?.address : undefined

  return (
    <div role="status" className="flex flex-shrink-0 items-center justify-center gap-2 border-b border-gray-800 bg-gray-900 px-3 py-1 text-xs text-gray-300">
      <span className={`h-2 w-2 flex-shrink-0 rounded-full ${DOT[label.tone]}`} />
      <span className="flex-shrink-0">{label.text}</span>
      {device && <span className="min-w-0 truncate text-gray-400">{device}</span>}
      {connected && <span className="flex-shrink-0 tabular-nums text-gray-500">{formatBytes(bytes)} · {formatBytes(rate)}/s</span>}
      {simulating && <span className="flex-shrink-0 text-purple-300">(simulador)</span>}
    </div>
  )
}
