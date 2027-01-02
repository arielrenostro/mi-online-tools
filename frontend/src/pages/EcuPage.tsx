import { useEffect } from 'react'
import { SerialHelp } from '@/features/live/SerialHelp'
import { ConnectionHelp } from '@/features/live/ConnectionHelp'
import { DeviceSearch } from '@/features/live/DeviceSearch'
import { EnginePhaseRow } from '@/features/live/EnginePhaseRow'
import { LambdaLoopRow } from '@/features/live/LambdaLoopRow'
import { PairingPanel } from '@/features/live/PairingPanel'
import { SimulatorCard } from '@/features/live/SimulatorCard'
import { StateCard } from '@/features/live/StateCard'
import { ecuView } from '@/live/ecuView'
import { webSerial } from '@/live/webSerial'
import { useLiveStore } from '@/store/liveStore'

export default function EcuPage() {
  const link              = useLiveStore(s => s.link)
  const bridge            = useLiveStore(s => s.bridge)
  const pairing           = useLiveStore(s => s.pairing)
  const pairReply         = useLiveStore(s => s.pairReply)
  const simulating        = useLiveStore(s => s.simulating)
  const wakeLockSupported = useLiveStore(s => s.wakeLockSupported)
  const mode              = useLiveStore(s => s.mode)
  const remembered        = useLiveStore(s => s.remembered)
  const enter             = useLiveStore(s => s.enter)

  useEffect(() => { enter() }, [enter])

  const view = ecuView({
    link, bridge, pairing, pairReply, simulating, mode, remembered, serialSupported: !!webSerial(),
  })
  const request = view.pairing?.request

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <StateCard step={view.step} exit={view.exit} leave={view.leave} chooser={view.chooser} chooseOther={view.chooseOther} />
      {view.devices && <DeviceSearch scanning={view.step === 'scanning'} />}
      {view.pairing && request && (
        <PairingPanel key={`${request.kind}-${request.address}-${request.code ?? ''}`}
                      request={request} reply={view.pairing.reply} />
      )}
      {view.phase && (
        <section aria-label="Ajustes na ECU" className="flex flex-col divide-y divide-surface-line rounded-card border border-surface-line bg-surface-elevated px-4">
          <h2 className="py-3 text-xs font-medium text-gray-400">Ajustes na ECU</h2>
          <div className="py-3"><EnginePhaseRow /></div>
          <div className="py-3"><LambdaLoopRow /></div>
        </section>
      )}
      {view.help && <ConnectionHelp />}
      {view.pairingHelp && <SerialHelp allPortsOption={view.step === 'off'} />}

      {/* No fim da tela: não disputa espaço com a conexão real. */}
      {view.simulator && <SimulatorCard mode={view.simulator} />}

      {!wakeLockSupported && (
        <p className="text-xs text-warning">Este navegador não mantém a tela ligada: ajuste o bloqueio automático do aparelho.</p>
      )}
    </div>
  )
}
