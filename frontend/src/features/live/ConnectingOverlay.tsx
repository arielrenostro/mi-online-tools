import { useLiveStore } from '@/store/liveStore'
import { errorMessage } from '@/live/messages'
import { ConnectionHelp } from './ConnectionHelp'

const secondary = 'rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:border-gray-400'

/** Bloqueia a seção enquanto a ponte não responde ou está conectando à Master; sempre tem uma saída. */
export function ConnectingOverlay() {
  const link       = useLiveStore(s => s.link)
  const failed     = useLiveStore(s => s.failed)
  const bridge     = useLiveStore(s => s.bridge)
  const errorCode  = useLiveStore(s => s.errorCode)
  const simulating = useLiveStore(s => s.simulating)
  const cancel         = useLiveStore(s => s.cancel)
  const disconnect     = useLiveStore(s => s.disconnect)
  const startSimulator = useLiveStore(s => s.startSimulator)

  const noBridge = link === 'connecting'
  const toMaster = link === 'open' && (bridge?.state === 'connecting' || bridge?.state === 'reconnecting')
  if (!noBridge && !toMaster) return null

  const who = bridge?.device?.name || bridge?.device?.address
  const title = noBridge ? 'Conectando à ponte…'
    : bridge?.state === 'reconnecting' ? `Reconectando${who ? ` a ${who}` : ''}…`
    : `Conectando${who ? ` a ${who}` : ''}…`

  return (
    <div className="absolute inset-0 z-20 overflow-auto bg-gray-950/95">
      <div role="status" className="mx-auto flex min-h-full max-w-sm flex-col items-center justify-center gap-4 p-4 text-center">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-blue-400" />
        <p className="text-base text-gray-200">{title}</p>
        {toMaster && bridge?.retry_in_ms !== undefined && (
          <p className="text-sm text-gray-500">Nova tentativa em {Math.ceil(bridge.retry_in_ms / 1000)} s</p>
        )}
        {toMaster && errorCode && <p className="text-sm text-amber-400">{errorMessage(errorCode)}</p>}
        {noBridge && failed && !simulating && <ConnectionHelp />}
        <button onClick={noBridge ? cancel : disconnect} className={secondary}>
          {noBridge ? 'Cancelar' : 'Desconectar'}
        </button>
        {noBridge && !simulating && (
          <button onClick={() => void startSimulator()} className="text-sm text-gray-500 underline hover:text-gray-300">
            Usar o simulador
          </button>
        )}
      </div>
    </div>
  )
}
