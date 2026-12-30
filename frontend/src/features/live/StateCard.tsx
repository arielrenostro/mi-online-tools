import { Button } from '@/components/ui/Button'
import { LeaveButton } from '@/features/live/LeaveButton'
import { StatusMark } from '@/components/ui/StatusChip'
import { useByteRate, useConnectionStatus } from '@/hooks/useConnectionStatus'
import type { EcuExit, EcuLeave, EcuStep } from '@/live/ecuView'
import { errorMessage } from '@/live/messages'
import { formatBytes } from '@/live/status'
import { useLiveStore } from '@/store/liveStore'

const EXIT_LABEL: Record<EcuExit, string> = {
  connect: 'Conectar', reconnect: 'Reconectar', cancelBridge: 'Cancelar', cancelMaster: 'Cancelar',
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
export function StateCard({ step, title, exit, leave }: {
  step: EcuStep; title: string | null; exit: EcuExit | null; leave: EcuLeave[]
}) {
  const { state, text } = useConnectionStatus()
  const retryIn   = useLiveStore(s => s.bridge?.retry_in_ms)
  const errorCode = useLiveStore(s => s.errorCode)
  const { start, cancel, disconnect } = useLiveStore.getState()
  const run: Record<EcuExit, () => void> = {
    connect: start, reconnect: start, cancelBridge: cancel, cancelMaster: disconnect,
  }

  return (
    <section aria-label="Estado da conexão" className="flex flex-col gap-3 rounded-card border border-surface-line bg-surface-elevated p-4">
      <div className="flex items-center gap-3">
        {state !== 'off' && <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center [&>span]:scale-150"><StatusMark state={state} /></span>}
        <div className="min-w-0">
          <h2 role="status" className="text-base font-medium text-ink">{title ?? text}</h2>
          {step === 'connected' && <ConnectedDetails />}
          {step === 'reconnecting' && retryIn !== undefined && (
            <p className="text-sm text-ink-label">Nova tentativa em {Math.ceil(retryIn / 1000)} s</p>
          )}
        </div>
      </div>
      {step === 'replaced' && <p className="text-sm text-ink-secondary">A ponte atende um aparelho por vez.</p>}
      {step === 'incompatible' && <p className="text-sm text-ink-secondary">Atualize o firmware da ponte ou o app.</p>}
      {errorCode && <p role="alert" className="text-sm text-warning">{errorMessage(errorCode)}</p>}
      {exit && (
        <Button variant={exit === 'connect' || exit === 'reconnect' ? 'primary' : 'secondary'} onClick={run[exit]}>
          {EXIT_LABEL[exit]}
        </Button>
      )}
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
