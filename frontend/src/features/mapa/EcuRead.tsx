import { Link } from 'react-router-dom'
import { Button, type ButtonVariant } from '@/components/ui/Button'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { useLiveStore } from '@/store/liveStore'
import { useEcuReadStore } from '@/store/ecuReadStore'
import { useMapStore } from '@/store/mapStore'
import { ImportTablesDialog } from './arquivo/ImportTablesDialog'
import type { TableId } from '@/types/map'

/** Estado da conexão nas abas de Mapas, com o caminho para conectar. */
export function EcuConnectionLine() {
  const { state, text } = useConnectionStatus()
  const start = useLiveStore(s => s.start)
  return (
    <p className="flex flex-wrap items-center justify-end gap-x-3 px-4 pt-2 text-xs text-ink-secondary">
      <span>ECU: {state === 'off' ? 'desconectada' : text}</span>
      {state === 'off' && <Button variant="text" className="!px-0 !text-xs" onClick={start}>Conectar</Button>}
      {state !== 'off' && state !== 'connected' && <Link to="/ecu" className="underline">Abrir a tela ECU</Link>}
    </p>
  )
}

/** Pede a leitura dos eixos e das tabelas dadas; só com a ECU transmitindo. */
export function EcuReadButton({ tables, label = 'Ler da ECU', variant = 'secondary' }: {
  tables: TableId[]; label?: string; variant?: ButtonVariant
}) {
  const progress = useEcuReadStore(s => s.progress)
  const read = useEcuReadStore(s => s.read)
  const connected = useConnectionStatus().state === 'connected'
  return (
    <Button variant={variant} disabled={progress !== null || !connected} onClick={() => void read(tables)}>
      {progress ? `Lendo… ${progress.done}/${progress.total}` : label}
    </Button>
  )
}

/** O que a leitura tem a dizer: a falha e a escolha do que aplicar. */
export function EcuReadFeedback() {
  const error   = useEcuReadStore(s => s.error)
  const pending = useEcuReadStore(s => s.pending)
  const apply   = useEcuReadStore(s => s.apply)
  const discard = useEcuReadStore(s => s.discard)
  const current         = useMapStore(s => s.originalMap)
  const isDirty         = useMapStore(s => s.isDirty)
  const isDirtyIgnition = useMapStore(s => s.isDirtyIgnition)
  const isDirtyLambda   = useMapStore(s => s.isDirtyLambda)

  return (
    <>
      {error && (
        <p role="alert" className="mx-4 mt-3 rounded-control bg-danger/10 p-3 text-sm text-ink">
          {error} <Link to="/ecu" className="underline">Abrir a tela ECU</Link>
        </p>
      )}
      {pending && (
        <ImportTablesDialog
          file={pending}
          current={current}
          edited={{ ve: isDirty, ignition: isDirtyIgnition, lambda: isDirtyLambda }}
          onClose={discard}
          onConfirm={selection => void apply(selection)}
        />
      )}
    </>
  )
}
