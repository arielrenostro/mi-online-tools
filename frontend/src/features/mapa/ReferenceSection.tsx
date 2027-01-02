import MapWithChart from '@/components/MapWithChart'
import { useUIStore } from '@/store/uiStore'
import type { Selection } from '@/utils/mapEditOps'
import type { AxisNames } from '@/components/MapChart/axisNames'
import type { Axes } from '@/types/map'

interface Props {
  map:         Axes | null
  /** Valores já na escala de exibição. */
  cells:       number[][] | null
  /** Os pontos da referência são outros que os da edição. */
  otherAxes:   boolean
  /** Sem edição, a referência fica aberta: é o que há para ver. */
  forceOpen:   boolean
  valueLabel?:  string
  axisNames?:   AxisNames
  formatValue: (v: number | boolean | null) => string
  selection?:         Selection
  onSelectionChange?: (selection: Selection) => void
  onKeyDelegate?:     (e: React.KeyboardEvent) => void
}

/** Somente leitura: o mapa da ECU ou o do arquivo, à escolha. */
export default function ReferenceSection({
  map, cells, otherAxes, forceOpen, valueLabel, formatValue, selection, onSelectionChange, onKeyDelegate, axisNames,
}: Props) {
  const collapsed    = useUIStore(s => s.referenceCollapsed) && !forceOpen
  const setCollapsed = useUIStore(s => s.setReferenceCollapsed)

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
          Comparar com a referência
        </button>
      </div>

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
            axisNames={axisNames}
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
