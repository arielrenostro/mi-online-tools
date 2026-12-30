import { useMemo, useRef, useState } from 'react'
import { useMapStore } from '@/store/mapStore'
import { useSessionStore } from '@/store/sessionStore'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'
import ConfirmDialog from '@/components/ConfirmDialog'
import { exportMapCsv, downloadCsv, isPartialBase } from '@/utils/mapExporter'
import { EcuReadButton } from '../EcuRead'
import { summarizeMap, type MapInfo } from '@/utils/mapInfo'
import { TABLE_IDS, TABLE_NAMES, type ImportItem } from '@/utils/mapImport'
import { ImportTablesDialog } from './ImportTablesDialog'
import type { ParsedMapFile, TableId } from '@/types/map'

const isCsv = (f: File) => f.name.toLowerCase().endsWith('.csv')

function UploadIcon({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
  )
}

function editedLabel(n: number): string {
  if (n === 0) return 'sem edições'
  return `${n} ${n === 1 ? 'célula editada' : 'células editadas'}`
}

function tableLabel(table: MapInfo['tables'][TableId]): string {
  if (!table) return 'não carregada'
  if (!table.origin) return editedLabel(table.edited)
  const { origin } = table
  const [from, at] = origin.kind === 'ecu' ? ['ECU', origin.readAt] : [origin.fileName, origin.importedAt]
  const when = new Date(at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
  return `${from} (${when}) · ${editedLabel(table.edited)}`
}

function InfoRow({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-2 border-b border-gray-800 last:border-b-0">
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className={`text-sm text-right ${muted ? 'text-gray-500' : 'text-gray-200'} break-all`}>{value}</dd>
    </div>
  )
}

function MapInfoCard({ info }: { info: MapInfo }) {
  return (
    <section className="rounded-2xl border border-gray-700 bg-gray-900 px-5 py-3">
      <h2 className="text-sm font-semibold text-gray-300 py-2">Informações do mapa</h2>
      <dl>
        <InfoRow label="Arquivo" value={info.name} />
        <InfoRow label="Grade" value={`${info.rpmCount} colunas de RPM × ${info.mapCount} linhas de MAP`} />
        <InfoRow label="Faixa de RPM" value={`${info.rpmMin} – ${info.rpmMax}`} />
        <InfoRow label="Faixa de MAP" value={`${info.mapMin} – ${info.mapMax} kPa`} />
        {TABLE_IDS.map(id => (
          <InfoRow key={id} label={TABLE_NAMES[id]} value={tableLabel(info.tables[id])} muted={!info.tables[id]?.edited} />
        ))}
      </dl>
    </section>
  )
}

export function ArquivoTab() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [pendingFile, setPendingFile] = useState<ParsedMapFile | null>(null)
  const [removeOpen, setRemoveOpen] = useState(false)
  const [partialOpen, setPartialOpen] = useState(false)

  const isRestoring         = useSessionStore(s => s.isRestoring)
  const originalMap         = useMapStore(s => s.originalMap)
  const editableMap         = useMapStore(s => s.editableMap)
  const editableIgnitionMap = useMapStore(s => s.editableIgnitionMap)
  const editableLambdaMap   = useMapStore(s => s.editableLambdaMap)
  const isDirty             = useMapStore(s => s.isDirty)
  const isDirtyIgnition     = useMapStore(s => s.isDirtyIgnition)
  const isDirtyLambda       = useMapStore(s => s.isDirtyLambda)
  const hasEdits            = isDirty || isDirtyIgnition || isDirtyLambda
  const isLoading           = useMapStore(s => s.isLoading)
  const lastError           = useMapStore(s => s.lastError)
  const readMapFile         = useMapStore(s => s.readMapFile)
  const importTables        = useMapStore(s => s.importTables)
  const clear               = useMapStore(s => s.clear)

  const info = useMemo(
    () => (originalMap ? summarizeMap(originalMap, editableMap, editableIgnitionMap, editableLambdaMap) : null),
    [originalMap, editableMap, editableIgnitionMap, editableLambdaMap],
  )

  if (isRestoring) return <SessionRestoringSpinner />

  const hasMap = originalMap !== null

  async function requestLoad(file: File | undefined) {
    if (!file || !isCsv(file) || isLoading) return
    setPendingFile(await readMapFile(file))
  }

  async function confirmImport(selection: ImportItem[]) {
    const file = pendingFile
    setPendingFile(null)
    if (file) await importTables(file, selection)
  }

  async function confirmRemove() {
    setRemoveOpen(false)
    await clear()
  }

  function handleExport() {
    if (!originalMap) return
    if (isPartialBase(originalMap.rawLines)) setPartialOpen(true)
    else exportCsv()
  }

  function exportCsv() {
    setPartialOpen(false)
    if (!originalMap) return
    const content = exportMapCsv(originalMap.rawLines, editableMap, editableIgnitionMap, editableLambdaMap)
    downloadCsv(content, `${originalMap.name.replace(/\.csv$/i, '')}_tuned.csv`)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const csv = Array.from(e.dataTransfer.files).find(isCsv)
    void requestLoad(csv)
  }

  async function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    await requestLoad(file)
  }

  const btn = 'px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed'

  return (
    <div className="max-w-3xl mx-auto px-6 py-6 flex flex-col gap-5">
      <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handlePick} />

      {lastError && (
        <p role="alert" className="text-sm text-red-400 bg-red-950 rounded-lg p-3">{lastError}</p>
      )}

      {!hasMap && (
        <div
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
          className="flex flex-col items-center justify-center gap-5 text-center rounded-2xl border border-dashed border-gray-700 px-6 py-16"
        >
          <UploadIcon className="w-12 h-12 text-gray-600" />
          <div>
            <h2 className="text-xl font-semibold text-gray-300">Nenhum mapa carregado</h2>
            <p className="text-sm text-gray-500 mt-1">
              Importe um arquivo CSV da MasterInjection, ou solte-o aqui.
            </p>
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={isLoading}
            className={`${btn} bg-accent hover:bg-accent-hover text-surface px-5 py-2.5`}
          >
            {isLoading ? 'Importando…' : 'Importar mapa'}
          </button>
          <EcuReadButton tables={TABLE_IDS} label="Ler tudo da ECU" />
        </div>
      )}

      {hasMap && info && (
        <div onDragOver={e => e.preventDefault()} onDrop={handleDrop} className="flex flex-col gap-5">
          <MapInfoCard info={info} />
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={isLoading}
              className={`${btn} bg-gray-800 hover:bg-gray-700 text-gray-200`}
            >
              {isLoading ? 'Importando…' : 'Importar mapa'}
            </button>
            <EcuReadButton tables={TABLE_IDS} label="Ler tudo da ECU" />
            <button onClick={handleExport} className={`${btn} bg-accent hover:bg-accent-hover text-surface`}>
              Exportar mapa
            </button>
            <button
              onClick={() => setRemoveOpen(true)}
              disabled={isLoading}
              className={`${btn} ml-auto bg-gray-800 hover:bg-red-900 text-red-300`}
            >
              Remover mapa
            </button>
          </div>
          <p className="text-xs text-gray-600">Você também pode soltar um CSV nesta área para substituir o mapa.</p>
        </div>
      )}

      {pendingFile && (
        <ImportTablesDialog
          file={pendingFile}
          current={originalMap}
          edited={{ ve: isDirty, ignition: isDirtyIgnition, lambda: isDirtyLambda }}
          onClose={() => setPendingFile(null)}
          onConfirm={confirmImport}
        />
      )}
      <ConfirmDialog
        open={partialOpen}
        onClose={() => setPartialOpen(false)}
        onConfirm={exportCsv}
        title="Exportar mapa incompleto?"
        message="Este mapa foi lido da ECU: o arquivo terá só os eixos e as tabelas carregadas, sem os outros parâmetros de um mapa MasterInjection."
        confirmLabel="Exportar"
        variant="default"
      />
      <ConfirmDialog
        open={removeOpen}
        onClose={() => setRemoveOpen(false)}
        onConfirm={confirmRemove}
        title="Remover mapa?"
        message={
          hasEdits
            ? 'O mapa e as edições feitas nele serão descartados. Exporte antes se quiser guardá-las. Logs e runs de correção não são afetados.'
            : 'O mapa será descartado. Logs e runs de correção não são afetados.'
        }
        confirmLabel="Remover"
      />
    </div>
  )
}
