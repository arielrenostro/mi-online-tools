import { useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { useLiveStore } from '@/store/liveStore'
import { useTelemetryStore } from '@/store/telemetryStore'
import { toastError, toastInfo } from '@/store/toastStore'

/** Abre ou fecha a malha lambda. O estado não é guardado: o resultado é o eco da ECU. */
async function send(open: boolean) {
  const action = open ? 'abrir' : 'fechar'
  const accepted = await useLiveStore.getState().setLambdaLoop(open).catch(() => false)
  if (accepted) toastInfo(`Comando de ${action} a malha aceito pela ECU.`)
  else toastError(`A ECU não respondeu: não se sabe se o comando de ${action} a malha foi aplicado.`)
}

export function LambdaLoopRow() {
  const sending = useLiveStore(s => s.lambdaSending)
  const ready   = useTelemetryStore(s => s.phase === 'streaming' && !s.noData)
  const [asking, setAsking] = useState(false)

  // A confirmação some se a Master parar de transmitir, e não volta sozinha.
  if (asking && !ready) setAsking(false)

  return (
    <section aria-label="Malha lambda">
      <h3 className="text-sm text-gray-400">Malha lambda</h3>
      <p className="mb-2 mt-1 text-xs text-ink-label">Volta ao normal ao religar a ECU.</p>
      {sending && <p role="status" className="text-xs text-amber-400">Enviando para a ECU…</p>}
      {ready && !sending && (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => setAsking(true)}>Abrir malha</Button>
          <Button variant="secondary" onClick={() => void send(false)}>Fechar malha</Button>
        </div>
      )}
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        onConfirm={() => { setAsking(false); void send(true) }}
        title="Abrir a malha lambda?"
        message="A ECU deixa de corrigir a mistura. Rodar assim pode ser perigoso. Ao religar a ECU, a malha volta ao normal."
        confirmLabel="Abrir"
      />
    </section>
  )
}
