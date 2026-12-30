import { useEffect } from 'react'
import { Button, buttonClass } from '@/components/ui/Button'
import { StatusChip } from '@/components/ui/StatusChip'
import { ConnectionHelp } from '@/features/live/ConnectionHelp'
import { ConnectionProgress } from '@/features/live/ConnectionProgress'
import { DeviceSearch } from '@/features/live/DeviceSearch'
import { EnginePhaseRow } from '@/features/live/EnginePhaseRow'
import { LeaveButton } from '@/features/live/LeaveButton'
import { PairingPanel } from '@/features/live/PairingPanel'
import { useByteRate, useConnectionStatus } from '@/hooks/useConnectionStatus'
import { errorMessage } from '@/live/messages'
import { formatBytes } from '@/live/status'
import { useLiveStore } from '@/store/liveStore'

function ConnectionDetails() {
  const { state, text, connected, device } = useConnectionStatus()
  const bytes      = useLiveStore(s => s.bytesReceived)
  const simulating = useLiveStore(s => s.simulating)
  const rate       = useByteRate()

  return (
    <section aria-label="Estado da conexão" className="flex flex-col items-start gap-1">
      <div role="status"><StatusChip state={state} label={text} /></div>
      {device && <p className="max-w-full truncate text-sm text-ink-secondary">{device}</p>}
      {connected && <p className="text-sm tabular-nums text-ink-label">{formatBytes(bytes)} · {formatBytes(rate)}/s</p>}
      {simulating && <p className="text-sm text-ink-secondary">Simulador ativo (PIN 1234)</p>}
    </section>
  )
}

export default function EcuPage() {
  const link              = useLiveStore(s => s.link)
  const bridge            = useLiveStore(s => s.bridge)
  const pairing           = useLiveStore(s => s.pairing)
  const errorCode         = useLiveStore(s => s.errorCode)
  const simulating        = useLiveStore(s => s.simulating)
  const wakeLockSupported = useLiveStore(s => s.wakeLockSupported)
  const { enter, start, cancel, startSimulator, stopSimulator } = useLiveStore.getState()

  useEffect(() => { enter() }, [enter])

  const state = link === 'open' ? bridge?.state : undefined
  const busyToMaster = state === 'connecting' || state === 'reconnecting'
  const leaveClass = buttonClass('secondary', 'flex-1')

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <ConnectionDetails />

      {!wakeLockSupported && (
        <p className="text-xs text-warning">Este navegador não mantém a tela ligada: ajuste o bloqueio automático do aparelho.</p>
      )}
      {errorCode && !busyToMaster && <p role="alert" className="text-sm text-warning">{errorMessage(errorCode)}</p>}
      {link === 'replaced' && <p className="text-center text-sm text-ink">Outro aparelho assumiu a ponte.</p>}
      {link === 'incompatible' && (
        <p className="text-center text-sm text-danger">A versão da ponte é incompatível com o app. Atualize o firmware ou o app.</p>
      )}

      <ConnectionProgress />

      {(state === 'idle' || state === 'scanning') && <DeviceSearch />}
      {state === 'pairing' && (pairing
        ? <PairingPanel key={`${pairing.kind}-${pairing.address}-${pairing.code ?? ''}`} request={pairing} />
        : <p className="text-center text-sm text-ink-secondary">Pareando…</p>)}

      <ConnectionHelp />

      {state === 'connected' && <EnginePhaseRow />}

      {/* Os botões de conexão ficam sempre por último: longe de toques sem querer. */}
      <section aria-label="Conexão" className="flex flex-col gap-3">
        {link === 'off' && <Button onClick={start}>Conectar</Button>}
        {link === 'replaced' && <Button onClick={start}>Reconectar</Button>}
        {link === 'connecting' && <Button variant="secondary" onClick={cancel}>Cancelar</Button>}
        {(state === 'connected' || state === 'pairing' || busyToMaster) && (
          <div className="flex gap-2">
            <LeaveButton action="disconnect" className={leaveClass} />
            <LeaveButton action="forget" className={leaveClass} />
          </div>
        )}
        {simulating && <Button variant="text" onClick={stopSimulator}>Sair do simulador</Button>}
        {!simulating && state !== 'connected' && (
          <Button variant="text" onClick={() => void startSimulator()}>Usar o simulador</Button>
        )}
      </section>
    </div>
  )
}
