import { Button } from '@/components/ui/Button'
import { LeaveButton } from '@/features/live/LeaveButton'
import { ModeChooser } from '@/features/live/ModeChooser'
import { StatusMark } from '@/components/ui/StatusChip'
import { useByteRate, useConnectionStatus } from '@/hooks/useConnectionStatus'
import type { EcuExit, EcuLeave, EcuStep } from '@/live/ecuView'
import { errorMessage } from '@/live/messages'
import { formatBytes } from '@/live/status'
import { useLiveStore } from '@/store/liveStore'

const EXIT_LABEL: Record<EcuExit, string> = {
  connect: 'Conectar', choose: 'Escolher a Master', reconnect: 'Reconectar', cancelBridge: 'Cancelar', cancelMaster: 'Cancelar',
}

function ConnectedDetails() {
  const { device } = useConnectionStatus()
  const bytes = useLiveStore(s => s.bytesReceived)
  const rate  = useByteRate()
  return (
    <>
      {device && <p className="truncate text-sm text-ink-secondary">{device}</p>}
      <p className="text-sm tabular-nums text-ink-label">Recebido {formatBytes(bytes)} · {formatBytes(rate)}/s</p>
    </>
  )
}

/** O único lugar da tela que diz em que pé a conexão está e que a controla. */
export function StateCard({ step, exit, leave, chooser, chooseOther }: {
  step: EcuStep; exit: EcuExit | null; leave: EcuLeave[]; chooser: boolean; chooseOther: boolean
}) {
  const { rows } = useConnectionStatus()
  const retryIn   = useLiveStore(s => s.bridge?.retry_in_ms)
  const errorCode = useLiveStore(s => s.errorCode)
  const { start, cancel, disconnect, chooseMaster } = useLiveStore.getState()
  const run: Record<EcuExit, () => void> = {
    connect: start, choose: chooseMaster, reconnect: start, cancelBridge: cancel, cancelMaster: disconnect,
  }

  return (
    <section aria-label="Estado da conexão" className="flex flex-col gap-3 rounded-card border border-surface-line bg-surface-elevated p-4">
      {chooser && <ModeChooser />}
      <ul role="status" className="flex flex-col gap-2">
        {rows.map(({ name, text, mark }) => (
          <li key={name} className="flex items-center gap-3">
            <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center [&>span]:scale-125"><StatusMark state={mark} /></span>
            <span className="w-16 flex-shrink-0 text-sm text-ink-label">{name}</span>
            <span className="min-w-0 text-base font-medium text-ink">{text}</span>
          </li>
        ))}
      </ul>
      {step === 'connected' && <ConnectedDetails />}
      {step === 'reconnecting' && retryIn !== undefined && (
        <p className="text-sm text-ink-label">Nova tentativa em {Math.ceil(retryIn / 1000)} s</p>
      )}
      {step === 'replaced' && <p className="text-sm text-ink-secondary">A ponte atende um aparelho por vez.</p>}
      {step === 'incompatible' && <p className="text-sm text-ink-secondary">Atualize o firmware da ponte ou o app.</p>}
      {errorCode && <p role="alert" className="text-sm text-warning">{errorMessage(errorCode)}</p>}
      {exit && (
        <Button variant={exit === 'connect' || exit === 'choose' || exit === 'reconnect' ? 'primary' : 'secondary'} onClick={run[exit]}>
          {EXIT_LABEL[exit]}
        </Button>
      )}
      {chooseOther && <Button variant="text" onClick={chooseMaster}>Escolher outro dispositivo</Button>}
      {leave.length > 0 && (
        <div className="flex flex-col gap-1">
          {leave.map(action => (
            <LeaveButton key={action} action={action} variant={action === 'disconnect' ? 'secondary' : 'text'} />
          ))}
        </div>
      )}
    </section>
  )
}
