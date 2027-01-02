/** Barra única das abas de Mapa: referência, leitura, cópia, gravação e desfazer (capability `mapa-layout`). */
import { IconRedo, IconUndo } from '@/components/MapEditIcons'
import { SOURCE_NAMES } from '@/utils/mapReference'
import { EcuReadButton } from './EcuRead'
import { CopyToEditButton, EcuWriteButtons, SourceToggle } from './MapActions'
import type { MapModel, ReferenceSource, SettingsGroupId, TableId } from '@/types/map'

type Origin = NonNullable<MapModel['origins'][TableId]>

interface Props {
  tables?:   TableId[]
  groups?:   SettingsGroupId[]
  source:    ReferenceSource | null
  available: Record<ReferenceSource, boolean>
  origin?:   Origin | null
  canUndo:   boolean
  canRedo:   boolean
  onUndo:    () => void
  onRedo:    () => void
}

function originText(origin: Origin): string {
  const at = origin.kind === 'ecu' ? origin.readAt : origin.importedAt
  const from = origin.kind === 'ecu' ? SOURCE_NAMES.ecu : origin.fileName
  return `${from} · ${new Date(at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`
}

const ICON_BUTTON = 'min-h-touch-dense shrink-0 rounded-control border border-gray-700 px-2 text-ink disabled:opacity-40 sm:px-3'

export function MapToolbar({ tables = [], groups = [], source, available, origin, canUndo, canRedo, onUndo, onRedo }: Props) {
  return (
    <div role="toolbar" aria-label="Mapa" className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b border-gray-800 bg-surface px-3 py-2 sm:px-5">
      <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Referência</span>
      <SourceToggle selected={source} available={available} />
      {origin && <span className="min-w-0 flex-1 truncate text-xs text-gray-500" title={originText(origin)}>{originText(origin)}</span>}
      {/* No celular os botões encolhem para caber numa linha só. */}
      <div className="flex w-full items-center gap-1 overflow-x-auto sm:ml-auto sm:w-auto sm:gap-2 [&_button]:whitespace-nowrap [&_button]:px-1.5 [&_button]:text-xs sm:[&_button]:px-4 sm:[&_button]:text-sm">
        {/* Por assunto: a referência, a ECU e o histórico. */}
        <CopyToEditButton tables={tables} groups={groups} source={source} />
        <div className="flex items-center gap-1 sm:ml-3 sm:gap-2">
          <EcuReadButton tables={tables} groups={groups} />
          <EcuWriteButtons tables={tables} groups={groups} />
        </div>
        <button type="button" aria-label="Desfazer" title="Desfazer (Ctrl+Z)" className={`ml-auto sm:ml-3 ${ICON_BUTTON}`} disabled={!canUndo} onClick={onUndo}><IconUndo /></button>
        <button type="button" aria-label="Refazer" title="Refazer (Ctrl+Y)" className={ICON_BUTTON} disabled={!canRedo} onClick={onRedo}><IconRedo /></button>
      </div>
    </div>
  )
}
