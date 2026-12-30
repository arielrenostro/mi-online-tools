import { Link } from 'react-router-dom'
import { Button, type ButtonVariant } from '@/components/ui/Button'
import { useEcuReadStore } from '@/store/ecuReadStore'
import { useMapStore } from '@/store/mapStore'
import { ImportTablesDialog } from './arquivo/ImportTablesDialog'
import type { TableId } from '@/types/map'

/** Pede a leitura dos eixos e das tabelas dadas; durante a leitura mostra o progresso. */
export function EcuReadButton({ tables, label = 'Ler da ECU', variant = 'secondary' }: {
  tables: TableId[]; label?: string; variant?: ButtonVariant
}) {
  const progress = useEcuReadStore(s => s.progress)
  const read = useEcuReadStore(s => s.read)
  return (
    <Button variant={variant} disabled={progress !== null} onClick={() => void read(tables)}>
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
