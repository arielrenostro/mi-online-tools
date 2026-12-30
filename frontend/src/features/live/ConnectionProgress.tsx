import { errorMessage } from '@/live/messages'
import { useLiveStore } from '@/store/liveStore'

/** Enquanto a ponte não responde ou está chegando à Master: o que está acontecendo, sem bloquear nada. */
export function ConnectionProgress() {
  const link   = useLiveStore(s => s.link)
  const bridge = useLiveStore(s => s.bridge)

  const noBridge = link === 'connecting'
  const toMaster = link === 'open' && (bridge?.state === 'connecting' || bridge?.state === 'reconnecting')
  if (!noBridge && !toMaster) return null

  const who = bridge?.device?.name || bridge?.device?.address
  const title = noBridge ? 'Conectando à ponte…'
    : bridge?.state === 'reconnecting' ? `Reconectando${who ? ` a ${who}` : ''}…`
    : `Conectando${who ? ` a ${who}` : ''}…`

  return (
    <div role="status" className="flex flex-col items-center gap-2 py-2 text-center">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-gray-700 border-t-accent" />
      <p className="text-base text-ink">{title}</p>
      {toMaster && bridge?.retry_in_ms !== undefined && (
        <p className="text-sm text-ink-label">Nova tentativa em {Math.ceil(bridge.retry_in_ms / 1000)} s</p>
      )}
      {/* O erro da Master chega junto com a nova tentativa; fora dela a tela já o mostra. */}
      {toMaster && <RetryError />}
    </div>
  )
}

function RetryError() {
  const errorCode = useLiveStore(s => s.errorCode)
  return errorCode ? <p className="text-sm text-warning">{errorMessage(errorCode)}</p> : null
}
