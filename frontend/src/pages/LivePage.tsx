import { useEffect } from 'react'
import { useLiveStore } from '@/store/liveStore'
import { errorMessage } from '@/live/messages'
import { ConnectingOverlay } from '@/features/live/ConnectingOverlay'
import { ConnectionHelp } from '@/features/live/ConnectionHelp'
import { LeaveButton } from '@/features/live/LeaveButton'
import { LivePanel } from '@/features/live/LivePanel'
import { DeviceSearch } from '@/features/live/DeviceSearch'
import { PairingPanel } from '@/features/live/PairingPanel'
import { SignalList } from '@/features/live/SignalList'
import { useTelemetryStore } from '@/store/telemetryStore'

const primary = 'rounded-xl bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-500'
const secondary = 'flex-1 rounded-lg border border-gray-600 py-2 text-sm text-gray-300 hover:border-gray-400'

export default function LivePage() {
  const link          = useLiveStore(s => s.link)
  const bridge        = useLiveStore(s => s.bridge)
  const pairing       = useLiveStore(s => s.pairing)
  const errorCode     = useLiveStore(s => s.errorCode)
  const simulating    = useLiveStore(s => s.simulating)
  const wakeLockSupported = useLiveStore(s => s.wakeLockSupported)
  const hasValues     = useTelemetryStore(s => s.values !== null)
  const { enter, start, cancel, startSimulator, stopSimulator } = useLiveStore.getState()

  useEffect(() => { enter() }, [enter])

  const state = link === 'open' ? bridge?.state : undefined
  // Sem a tela "conectando" (já há valores), as ações dela passam para a página.
  const retrying = state === 'connecting' || state === 'reconnecting'

  return (
    <div className="relative h-full">
      {/* A rolagem é daqui: assim o painel mede a altura visível (`cqh`) para caber inteiro. */}
      <div className="h-full overflow-auto [container-type:size]">
      <div className="mx-auto flex max-w-md flex-col gap-4 px-2 py-2 sm:max-w-2xl landscape:max-w-5xl">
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

        {(state === 'connected' || hasValues) && <LivePanel />}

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

        {link === 'connecting' && hasValues && (
          <button onClick={cancel} className="rounded-lg border border-gray-600 py-2 text-sm text-gray-300 hover:border-gray-400">
            Cancelar
          </button>
        )}

        {(state === 'connected' || state === 'pairing' || retrying) && (
          <div className="flex gap-2">
            <LeaveButton action="disconnect" className={secondary} />
            <LeaveButton action="forget" className={secondary} />
          </div>
        )}

        {(state === 'connected' || hasValues) && <SignalList />}

        {!simulating && link !== 'connecting' && state !== 'connected' && (
          <button onClick={() => void startSimulator()} className="text-sm text-gray-500 underline hover:text-gray-300">
            Usar o simulador
          </button>
        )}

        <ConnectionHelp />
      </div>
      </div>
      <ConnectingOverlay />
    </div>
  )
}
