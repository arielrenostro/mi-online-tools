import { Button, type ButtonVariant } from '@/components/ui/Button'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { useEcuReadStore } from '@/store/ecuReadStore'
import { useUIStore } from '@/store/uiStore'
import type { SettingsGroupId, TableId } from '@/types/map'

/** Lê os eixos e as tabelas dadas para a referência ECU; só com a ECU transmitindo. */
export function EcuReadButton({ tables, groups, label = 'Ler da ECU', variant = 'secondary' }: {
  tables: TableId[]; groups?: SettingsGroupId[]; label?: string; variant?: ButtonVariant
}) {
  const progress = useEcuReadStore(s => s.progress)
  const read = useEcuReadStore(s => s.read)
  const connected = useConnectionStatus().state === 'connected'

  async function handleClick() {
    // O que acabou de ser lido fica à vista.
    if (await read(tables, groups)) {
      useUIStore.getState().setReferenceSource('ecu')
      useUIStore.getState().setReferenceCollapsed(false)
    }
  }

  return (
    <Button variant={variant} disabled={progress !== null || !connected} onClick={() => void handleClick()}>
      {progress ? `Lendo… ${progress.done}/${progress.total}` : label}
    </Button>
  )
}
