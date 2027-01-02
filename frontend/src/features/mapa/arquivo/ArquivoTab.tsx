import { useMemo, useRef, useState } from 'react'
import { editTables, useMapStore } from '@/store/mapStore'
import { useSessionStore } from '@/store/sessionStore'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { exportMapCsv, downloadCsv, isPartialBase, unexportedGroups } from '@/utils/mapExporter'
import { GROUP_IDS, GROUP_NAMES, invalidGroups } from '@/utils/mapSettings'
import { toastError } from '@/store/toastStore'
import { EcuReadButton } from '../EcuRead'
import { CopyToEditButton, EcuWriteButtons } from '../MapActions'
import { summarizeMap } from '@/utils/mapInfo'
import { TABLE_IDS, type ImportItem } from '@/utils/mapImport'
import { ImportTablesDialog } from './ImportTablesDialog'
import { LoadedMapsTable } from './LoadedMapsTable'
import { ActionGroup } from './ActionGroup'
import type { ParsedMapFile } from '@/types/map'

const isCsv = (f: File) => f.name.toLowerCase().endsWith('.csv')

export function ArquivoTab() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [pendingFile, setPendingFile] = useState<ParsedMapFile | null>(null)
  const [removeOpen, setRemoveOpen] = useState(false)
  const [partialOpen, setPartialOpen] = useState(false)

  const isRestoring         = useSessionStore(s => s.isRestoring)
  const fileMap             = useMapStore(s => s.fileMap)
  const ecuMap              = useMapStore(s => s.ecuMap)
  const axes                = useMapStore(s => s.axes)
  const editableMap         = useMapStore(s => s.editableMap)
  const editableIgnitionMap = useMapStore(s => s.editableIgnitionMap)
  const editableLambdaMap   = useMapStore(s => s.editableLambdaMap)
  const fileSettings        = useMapStore(s => s.fileSettings)
  const ecuSettings         = useMapStore(s => s.ecuSettings)
  const editSettings        = useMapStore(s => s.editSettings)
  const isLoading           = useMapStore(s => s.isLoading)
  const readMapFile         = useMapStore(s => s.readMapFile)
  const importTables        = useMapStore(s => s.importTables)
  const clear               = useMapStore(s => s.clear)
  const connected           = useConnectionStatus().state === 'connected'

  const info = useMemo(
    () => summarizeMap(fileMap, ecuMap, axes, editTables({ editableMap, editableIgnitionMap, editableLambdaMap }),
      fileSettings, ecuSettings, editSettings),
    [fileMap, ecuMap, axes, editableMap, editableIgnitionMap, editableLambdaMap, fileSettings, ecuSettings, editSettings],
  )

  if (isRestoring) return <SessionRestoringSpinner />

  const hasMap = !!(fileMap || ecuMap || axes || fileSettings || ecuSettings)
  const hasEdit = !!axes || GROUP_IDS.some(g => editSettings[g])
  const baseLines = fileMap?.rawLines ?? []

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
    const invalid = invalidGroups(editSettings)
    if (invalid.length > 0) {
      toastError(`Há campos inválidos em ${invalid.map(g => GROUP_NAMES[g]).join(', ')}. Nada foi exportado.`)
      return
    }
    if (isPartialBase(baseLines)) setPartialOpen(true)
    else exportCsv()
  }

  function exportCsv() {
    setPartialOpen(false)
    if (!hasEdit) return
    const ecuLines = ecuSettings?.lines ?? {}
    const left = unexportedGroups(baseLines, editSettings, ecuLines)
    if (left.length > 0) {
      toastError(`Sem as linhas no arquivo nem lidas da ECU, não exportado: ${left.map(g => GROUP_NAMES[g]).join(', ')}.`)
    }
    const content = exportMapCsv(baseLines, axes, editableMap, editableIgnitionMap, editableLambdaMap, editSettings, ecuLines)
    downloadCsv(content, `${(fileMap?.name ?? 'ECU').replace(/\.csv$/i, '')}_tuned.csv`)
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

  return (
    <div
      onDragOver={e => e.preventDefault()}
      onDrop={handleDrop}
      className="mx-auto flex max-w-screen-xl flex-col gap-4 px-3 py-6 sm:px-6"
    >
      <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handlePick} />

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-5">
        <section className="rounded-2xl border border-gray-700 bg-gray-900 px-2 py-3 sm:px-4">
          <h2 className="px-1.5 pb-2 text-base font-semibold text-gray-200 sm:px-0">O que está carregado</h2>
          <LoadedMapsTable info={info} />
          {hasMap ? (
            <p className="mt-3 px-1.5 text-xs text-gray-600 sm:px-0">Você também pode soltar um CSV nesta tela.</p>
          ) : (
            <p className="mt-4 rounded-lg border border-dashed border-gray-700 px-4 py-6 text-center text-sm text-gray-400">
              Nenhum mapa carregado. Importe um CSV da MasterInjection (ou solte-o aqui), leia da ECU ou edite direto em qualquer aba.
            </p>
          )}
        </section>

        <aside className="rounded-2xl border border-gray-700 bg-gray-900 px-4">
          <ActionGroup title="Arquivo" hint="CSV da MasterInjection">
            <Button variant={hasMap ? 'secondary' : 'primary'} disabled={isLoading} onClick={() => fileRef.current?.click()}>
              {isLoading ? 'Importando…' : 'Importar mapa'}
            </Button>
            {hasEdit && <Button variant="secondary" onClick={handleExport}>Exportar mapa</Button>}
          </ActionGroup>

          <ActionGroup title="Copiar para a edição" hint="Substitui a edição, com confirmação">
            <CopyToEditButton tables={TABLE_IDS} groups={GROUP_IDS} source={fileMap || fileSettings ? 'file' : null} label="Do arquivo" />
            <CopyToEditButton tables={TABLE_IDS} groups={GROUP_IDS} source={ecuMap || ecuSettings ? 'ecu' : null} label="Da ECU" />
          </ActionGroup>

          <ActionGroup
            title="ECU"
            hint={connected ? 'Conectada' : 'Desconectada'}
            note={connected ? null : 'Conecte na tela ECU para ler ou gravar.'}
          >
            <div className="col-span-full grid"><EcuReadButton tables={TABLE_IDS} groups={GROUP_IDS} label="Ler tudo da ECU" /></div>
            <EcuWriteButtons withSave tables={TABLE_IDS} groups={GROUP_IDS} label="Gravar tudo na ECU" />
          </ActionGroup>

          {hasMap && (
            <ActionGroup title="Descartar" hint="Edição e referências">
              <Button variant="secondary" className="!text-red-300" disabled={isLoading} onClick={() => setRemoveOpen(true)}>
                Remover mapa
              </Button>
            </ActionGroup>
          )}
        </aside>
      </div>

      {pendingFile && (
        <ImportTablesDialog
          file={pendingFile}
          current={fileMap}
          onClose={() => setPendingFile(null)}
          onConfirm={confirmImport}
        />
      )}
      <ConfirmDialog
        open={partialOpen}
        onClose={() => setPartialOpen(false)}
        onConfirm={exportCsv}
        title="Exportar mapa incompleto?"
        message="Este mapa não veio de um arquivo: o CSV terá só os eixos e as tabelas carregadas, sem os outros parâmetros de um mapa MasterInjection."
        confirmLabel="Exportar"
        variant="default"
      />
      <ConfirmDialog
        open={removeOpen}
        onClose={() => setRemoveOpen(false)}
        onConfirm={confirmRemove}
        title="Remover mapa?"
        message="O mapa em edição e as referências serão descartados. Exporte antes se quiser guardar as edições. Logs e runs de correção não são afetados."
        confirmLabel="Remover"
      />
    </div>
  )
}
