import MapWithChart from '@/components/MapWithChart'
import { EcuReadButton } from './EcuRead'
import { SourceToggle } from './MapActions'
import { useMapStore } from '@/store/mapStore'
import { useUIStore } from '@/store/uiStore'
import type { Selection } from '@/utils/mapEditOps'
import { SOURCE_NAMES } from '@/utils/mapReference'
import type { MapModel, ReferenceSource, TableId } from '@/types/map'

interface Props {
  table:       TableId
  /** A referência em exibição; `null` = nenhuma tem a tabela. */
  source:      ReferenceSource | null
  map:         MapModel | null
  /** Valores já na escala de exibição. */
  cells:       number[][] | null
  /** Os pontos da referência são outros que os da edição. */
  otherAxes:   boolean
  /** Sem edição, a referência fica aberta: é o que há para ver. */
  forceOpen:   boolean
  valueLabel?:  string
  formatValue: (v: number | boolean | null) => string
  selection?:         Selection
  onSelectionChange?: (selection: Selection) => void
  onKeyDelegate?:     (e: React.KeyboardEvent) => void
}

function originText(map: MapModel, table: TableId): string {
  const origin = map.origins[table]
  if (!origin) return ''
  const at = origin.kind === 'ecu' ? origin.readAt : origin.importedAt
  const from = origin.kind === 'ecu' ? SOURCE_NAMES.ecu : origin.fileName
  return `${from} · ${new Date(at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`
}

/** Somente leitura: o mapa da ECU ou o do arquivo, à escolha. */
export default function ReferenceSection({
  table, source, map, cells, otherAxes, forceOpen, valueLabel, formatValue, selection, onSelectionChange, onKeyDelegate,
}: Props) {
  const collapsed    = useUIStore(s => s.referenceCollapsed) && !forceOpen
  const setCollapsed = useUIStore(s => s.setReferenceCollapsed)
  const fileMap      = useMapStore(s => s.fileMap)
  const ecuMap       = useMapStore(s => s.ecuMap)

  return (
    <section className="px-5 pb-3">
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-expanded={!collapsed}
          className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-200 transition-colors"
        >
          <svg className={`w-3 h-3 transition-transform ${collapsed ? '' : 'rotate-90'}`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          Referência
        </button>
        <div className="ml-auto"><EcuReadButton tables={[table]} /></div>
      </div>

      {!collapsed && (
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <SourceToggle
            selected={source}
            available={{ ecu: !!ecuMap && hasTable(ecuMap, table), file: !!fileMap && hasTable(fileMap, table) }}
          />
          {map && <span className="text-xs text-gray-500 break-all">{originText(map, table)}</span>}
        </div>
      )}

      {!collapsed && !cells && (
        <p className="text-sm text-gray-500">Nenhuma referência desta tabela: importe um arquivo na aba Geral ou leia da ECU.</p>
      )}
      {!collapsed && map && cells && (
        <>
          {otherAxes && (
            <p className="mb-2 text-xs text-warning">
              Os eixos RPM/MAP desta referência são diferentes dos do mapa em edição: as células não são comparadas.
            </p>
          )}
          <MapWithChart
            valueLabel={valueLabel}
            cells={cells}
            rowHeaders={map.mapBreakpoints}
            colHeaders={map.rpmBreakpoints}
            colorScale="warm"
            readOnly
            formatValue={formatValue}
            selection={selection}
            onSelectionChange={onSelectionChange}
            onKeyDelegate={onKeyDelegate}
          />
        </>
      )}
    </section>
  )
}

function hasTable(map: MapModel, table: TableId): boolean {
  return { ve: map.cells, ignition: map.ignitionCells, lambda: map.lambdaCells }[table] !== null
}
