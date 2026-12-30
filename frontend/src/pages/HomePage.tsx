import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useMapStore } from '@/store/mapStore'
import { useLogStore, selectActiveLogs } from '@/store/logStore'
import { useSessionStore } from '@/store/sessionStore'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'
import { Button } from '@/components/ui/Button'
import { NavCard } from '@/components/ui/NavCard'
import { StatusChip } from '@/components/ui/StatusChip'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Botão de importar CSV que também recebe arquivos soltos sobre a área do card. */
function ImportArea({ label, multiple, onFiles, children }: {
  label: string | null; multiple?: boolean; onFiles: (files: File[]) => void; children: ReactNode
}) {
  const input = useRef<HTMLInputElement>(null)
  const csv = (files: FileList) => Array.from(files).filter(f => f.name.toLowerCase().endsWith('.csv'))

  return (
    <div className="flex flex-col gap-2"
         onDragOver={e => e.preventDefault()}
         onDrop={e => { e.preventDefault(); if (label) onFiles(csv(e.dataTransfer.files)) }}>
      {children}
      {label && (
        <>
          <input ref={input} type="file" accept=".csv" multiple={multiple} className="hidden"
                 onChange={e => { if (e.target.files) onFiles(csv(e.target.files)); e.target.value = '' }} />
          <Button variant="secondary" onClick={() => input.current?.click()}>{label}</Button>
        </>
      )}
    </div>
  )
}

export default function HomePage() {
  const isRestoring = useSessionStore(s => s.isRestoring)
  const originalMap = useMapStore(s => s.originalMap)
  const loadMap     = useMapStore(s => s.loadMap)
  const mapError    = useMapStore(s => s.lastError)
  const activeLogs  = useLogStore(selectActiveLogs).length
  const totalLogs   = useLogStore(s => s.logs.length)
  const addLog      = useLogStore(s => s.addLog)
  const logError    = useLogStore(s => s.lastError)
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

      <ImportArea label="Importar datalogs" multiple onFiles={async files => { for (const f of files) await addLog(f) }}>
        <NavCard to="/telemetria" icon="telemetry" title="Telemetria" description={`Painéis e datalog · ${logs}`} />
      </ImportArea>
      {logError && <p role="alert" className="text-sm text-warning">{logError}</p>}

      {/* Com um mapa carregado, trocar fica na aba Arquivo, que pede confirmação. */}
      <ImportArea label={originalMap ? null : 'Importar mapa'} onFiles={files => { if (files[0]) void loadMap(files[0]) }}>
        <NavCard to="/mapa" icon="maps" title="Mapas" description={originalMap ? originalMap.name : 'Nenhum mapa carregado'} />
      </ImportArea>
      {mapError && <p role="alert" className="text-sm text-warning">{mapError}</p>}

      <NavCard to="/settings" icon="settings" title="Ajustes" description="Constantes do motor e faixas dos sinais" />
    </div>
  )
}
