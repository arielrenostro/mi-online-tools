import { useEffect } from 'react'
import { useLiveStore } from '@/store/liveStore'
import { errorMessage } from '@/live/messages'
import { ConnectingOverlay } from '@/features/live/ConnectingOverlay'
import { ConnectionHelp } from '@/features/live/ConnectionHelp'
import { DeviceSearch } from '@/features/live/DeviceSearch'
import { PairingPanel } from '@/features/live/PairingPanel'

const primary = 'rounded-xl bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-500'
const secondary = 'flex-1 rounded-lg border border-gray-600 py-2 text-sm text-gray-300 hover:border-gray-400'

function formatBytes(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
}

export default function LivePage() {
  const link          = useLiveStore(s => s.link)
  const bridge        = useLiveStore(s => s.bridge)
  const pairing       = useLiveStore(s => s.pairing)
  const errorCode     = useLiveStore(s => s.errorCode)
  const bytesReceived = useLiveStore(s => s.bytesReceived)
  const simulating    = useLiveStore(s => s.simulating)
  const wakeLockSupported = useLiveStore(s => s.wakeLockSupported)
  const { enter, start, startSimulator, stopSimulator, disconnect, forget } = useLiveStore.getState()

  useEffect(() => { enter() }, [enter])

  const state = link === 'open' ? bridge?.state : undefined

  return (
    <div className="relative min-h-full">
      <div className="mx-auto flex max-w-md flex-col gap-4 px-4 py-6">
        {simulating && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-purple-700 bg-purple-900/30 px-3 py-2 text-sm text-purple-200">
            <span>Simulador ativo (PIN 1234)</span>
            <button onClick={stopSimulator} className="underline">Sair do simulador</button>
          </div>
        )}
        {!wakeLockSupported && (
          <p className="text-xs text-amber-400">
            Este navegador não mantém a tela ligada: ajuste o bloqueio automático do aparelho.
          </p>
        )}
        {errorCode && <p role="alert" className="text-sm text-amber-400">{errorMessage(errorCode)}</p>}

        {link === 'off' && <button onClick={start} className={primary}>Conectar</button>}

        {link === 'replaced' && (
          <>
            <p className="text-center text-sm text-gray-300">Outro aparelho assumiu a ponte.</p>
            <button onClick={start} className={primary}>Reconectar</button>
          </>
        )}

        {link === 'incompatible' && (
          <p className="text-center text-sm text-red-400">
            A versão da ponte é incompatível com o app. Atualize o firmware ou o app.
          </p>
        )}

        {(state === 'idle' || state === 'scanning') && <DeviceSearch />}

        {state === 'pairing' && (pairing
          ? <PairingPanel key={`${pairing.kind}-${pairing.address}-${pairing.code ?? ''}`} request={pairing} />
          : <p className="text-center text-sm text-gray-400">Pareando…</p>)}

        {state === 'connected' && (
          <div className="rounded-xl border border-green-700/60 bg-gray-900 p-4">
            <p className="text-xs font-medium text-green-400">Conectado</p>
            <p className="text-lg text-gray-100">{bridge?.device?.name || bridge?.device?.address}</p>
            <p className="mt-1 text-sm text-gray-500">Dados recebidos: {formatBytes(bytesReceived)}</p>
          </div>
        )}

        {(state === 'connected' || state === 'pairing') && (
          <div className="flex gap-2">
            <button onClick={disconnect} className={secondary}>Desconectar</button>
            <button onClick={forget} className={secondary}>Esquecer</button>
          </div>
        )}

        {!simulating && link !== 'connecting' && state !== 'connected' && (
          <button onClick={() => void startSimulator()} className="text-sm text-gray-500 underline hover:text-gray-300">
            Usar o simulador
          </button>
        )}

        <ConnectionHelp />
      </div>
      <ConnectingOverlay />
    </div>
  )
}
