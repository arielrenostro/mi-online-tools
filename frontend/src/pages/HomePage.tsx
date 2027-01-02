import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useMapStore } from '@/store/mapStore'
import { useLogStore, selectActiveLogs } from '@/store/logStore'
import { useSessionStore } from '@/store/sessionStore'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'
import { NavCard } from '@/components/ui/NavCard'
import { StatusChip } from '@/components/ui/StatusChip'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Recebe arquivos CSV soltos sobre o card. */
function DropArea({ onFiles, children }: { onFiles: (files: File[]) => void; children: ReactNode }) {
  return (
    <div className="flex flex-col"
         onDragOver={e => e.preventDefault()}
         onDrop={e => {
           e.preventDefault()
           onFiles(Array.from(e.dataTransfer.files).filter(f => f.name.toLowerCase().endsWith('.csv')))
         }}>
      {children}
    </div>
  )
}

export default function HomePage() {
  const isRestoring = useSessionStore(s => s.isRestoring)
  // O arquivo dá o nome; sem ele, o mapa veio da ECU.
  const mapName     = useMapStore(s => s.fileMap?.name ?? (s.ecuMap || s.axes ? 'Mapa da ECU' : null))
  const loadMap     = useMapStore(s => s.loadMap)
  const activeLogs  = useLogStore(selectActiveLogs).length
  const totalLogs   = useLogStore(s => s.logs.length)
  const addLog      = useLogStore(s => s.addLog)
  const connection  = useConnectionStatus()

  if (isRestoring) return <SessionRestoringSpinner />

  const logs = totalLogs === 0
    ? 'Nenhum datalog carregado'
    : `${plural(activeLogs, 'log ativo', 'logs ativos')} de ${plural(totalLogs, 'carregado', 'carregados')}`

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4">
      <Link to="/ecu" className="flex min-h-touch-glance items-center justify-between gap-3 rounded-card border border-surface-line bg-surface-elevated p-4 hover:border-gray-600">
        <span className="min-w-0">
          <span className="block text-base font-medium text-ink">ECU</span>
          <span className="block truncate text-sm text-ink-secondary">{connection.device ?? 'Abrir a ECU'}</span>
        </span>
        <StatusChip state={connection.state} label={connection.text} />
      </Link>

      <DropArea onFiles={async files => { for (const f of files) await addLog(f) }}>
        <NavCard to="/telemetria" icon="telemetry" title="Telemetria" description={`Painéis e datalog · ${logs}`} />
      </DropArea>

      {/* Com um mapa carregado, trocar fica na aba Geral, que pede confirmação. */}
      <DropArea onFiles={files => { if (files[0] && !mapName) void loadMap(files[0]) }}>
        <NavCard to="/mapa" icon="maps" title="Mapas" description={mapName ?? 'Nenhum mapa carregado'} />
      </DropArea>

      <NavCard to="/settings" icon="settings" title="Ajustes" description="Constantes do motor e faixas dos sinais" />
    </div>
  )
}
