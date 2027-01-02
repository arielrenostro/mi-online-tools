/**
 * Pressão alvo por marcha e rotação (capability `mapa-boost`). A tabela,
 * o gráfico, a referência e a seleção são os mesmos blocos das abas de mapa 16×16.
 */
import { useMemo } from 'react'
import type { CellChange } from '@/utils/mapEditOps'
import { GEAR_ROWS, targetAxes, targetCells, targetPatch } from '@/utils/boost'
import EditableMapSection from '../EditableMapSection'
import ReferenceSection from '../ReferenceSection'
import { useMapSelection } from '../useMapSelection'
import { SettingsTab } from '../settings/SettingsTab'
import { useSettings } from '../settings/useSettings'
import { useRpmColumns } from './useRpmColumns'

const VALUE_LABEL = 'Boost (kPa)'
const plain = (v: number | boolean | null) => (v === null ? '—' : String(v))

export function BoostTargetTab() {
  const settings = useSettings('boostTarget')
  const { labels, known } = useRpmColumns()
  const { selection, setSelection, editKeyRef, delegateKey } = useMapSelection()
  const { values, reference: source } = settings
  const axisNames = useMemo(() => targetAxes(known), [known])
  const cells = useMemo(() => targetCells(values), [values])
  const reference = useMemo(() => (source ? targetCells(source) : null), [source])

  /** Um passo de desfazer por chamada. */
  const change = (changes: CellChange[]) => settings.setMany(targetPatch(changes))

  return (
    <SettingsTab group="boostTarget" settings={settings} grid>
      <ReferenceSection
        map={source ? { mapBreakpoints: GEAR_ROWS, rpmBreakpoints: labels } : null}
        cells={reference}
        otherAxes={false}
        forceOpen={false}
        valueLabel={VALUE_LABEL}
        axisNames={axisNames}
        formatValue={plain}
        selection={selection}
        onSelectionChange={setSelection}
        onKeyDelegate={delegateKey}
      />

      <section>
        <h2 className="mb-2 px-5 text-xs font-semibold uppercase tracking-wider text-gray-400">Mapa em edição</h2>
        <EditableMapSection
          valueLabel={VALUE_LABEL}
          axisNames={axisNames}
          cells={cells}
          referenceCells={reference}
          rpmBreakpoints={labels}
          mapBreakpoints={GEAR_ROWS}
          onCellChange={(row, col, value) => change([{ row, col, value }])}
          onBulkChange={change}
          formatValue={plain}
          cellIssue={(row, col) => settings.issues[Object.keys(targetPatch([{ row, col, value: 0 }]))[0]]?.message}
          selection={selection}
          onSelectionChange={setSelection}
          keyHandlerRef={editKeyRef}
        />
      </section>

    </SettingsTab>
  )
}
