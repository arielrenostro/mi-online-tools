import { useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { useEcuReadStore } from '@/store/ecuReadStore'

/** Traz o mapa inteiro da ECU para a edição, sem passar pelas telas de mapa. */
export function CopyFromEcuCard() {
  const [open, setOpen] = useState(false)
  const progress = useEcuReadStore(s => s.progress)
  const connected = useConnectionStatus().state === 'connected'

  return (
    <div className="flex flex-col">
      <Button variant="secondary" disabled={!connected || progress !== null} onClick={() => setOpen(true)}>
        {progress ? `Lendo… ${progress.done}/${progress.total}` : 'Copiar tudo para edição'}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => { setOpen(false); void useEcuReadStore.getState().readAndCopy() }}
        title="Copiar o mapa da ECU?"
        message="O mapa será lido da ECU (eixos, VE, Ignição, Lambda alvo, Ac. Rápida e Rotação) e substituirá o que está em edição."
        confirmLabel="Ler e copiar"
      />
    </div>
  )
}
