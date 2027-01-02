/** Uma aba de tabela do mapa: a referência, a edição e o que a aba quiser abaixo. */
import { useMemo, type ReactNode } from 'react'
import ReferenceSection from './ReferenceSection'
import EditableMapSection from './EditableMapSection'
import { MapToolbar } from './MapToolbar'
import { useMapSelection } from './useMapSelection'
import { editTables, useMapStore } from '@/store/mapStore'
import { useUIStore } from '@/store/uiStore'
import { tableCells } from '@/utils/mapImport'
import { referenceSource, sameAxes } from '@/utils/mapReference'
import { tableBase } from '@/utils/editBase'
import type { MapModel, TableId } from '@/types/map'

type Selected = ReturnType<typeof useMapSelection>

interface Props {
  table: TableId
  /** Valor guardado ÷ escala = valor exibido. */
  scale?: number
  valueLabel?: string
  formatValue?: (v: number | boolean | null) => string
  formatTitleValue?: (v: number) => string
  children?: (selected: Selected) => ReactNode
}

const plain = (v: number | boolean | null) => (v === null ? '—' : String(v))

export function MapTableTab({ table, scale = 1, valueLabel, formatValue = plain, formatTitleValue, children }: Props) {
  const fileMap   = useMapStore(s => s.fileMap)
  const ecuMap    = useMapStore(s => s.ecuMap)
  const stateAxes = useMapStore(s => s.axes)
  const edited    = useMapStore(s => editTables(s)[table])
  const preferred = useUIStore(s => s.referenceSource)
  const selected  = useMapSelection()
  const { selection, setSelection, editKeyRef, delegateKey } = selected

  const actions = useMapStore.getState()
  const keys = {
    ve:       { update: actions.updateCell,         bulk: actions.bulkUpdateCells,         undo: actions.undo,         redo: actions.redo },
    ignition: { update: actions.updateIgnitionCell, bulk: actions.bulkUpdateIgnitionCells, undo: actions.undoIgnition, redo: actions.redoIgnition },
    lambda:   { update: actions.updateLambdaCell,   bulk: actions.bulkUpdateLambdaCells,   undo: actions.undoLambda,   redo: actions.redoLambda },
  }[table]
  const canUndo = useMapStore(s => ({ ve: s.history, ignition: s.historyIgnition, lambda: s.historyLambda })[table].length > 0)
  const canRedo = useMapStore(s => ({ ve: s.future, ignition: s.futureIgnition, lambda: s.futureLambda })[table].length > 0)

  const source = referenceSource(fileMap, ecuMap, table, preferred)
  const reference = source === 'ecu' ? ecuMap : source === 'file' ? fileMap : null
  const referenceCells = useMemo(
    () => (reference ? tableCells(reference, table)!.map(row => row.map(v => v / scale)) : null),
    [reference, table, scale],
  )
  // Sem edição, a tela já mostra de onde ela vai partir; a primeira alteração a cria.
  const base = useMemo(
    () => tableBase({ fileMap, ecuMap, axes: stateAxes }, table, preferred),
    [fileMap, ecuMap, stateAxes, table, preferred],
  )
  const axes  = stateAxes ?? base.axes
  const cells = useMemo(() => (edited ?? base.cells).map(row => row.map(v => v / scale)), [edited, base, scale])

  const otherAxes = !!reference && !sameAxes(reference, axes)
  // Grades de tamanhos diferentes não dividem a seleção.
  const sameSize = !reference || (
    reference.rpmBreakpoints.length === axes.rpmBreakpoints.length &&
    reference.mapBreakpoints.length === axes.mapBreakpoints.length
  )
  const stored = (v: number) => Math.round(v * scale)

  return (
    <div className="max-w-screen-2xl mx-auto">
      <MapToolbar
        tables={[table]}
        source={source}
        available={{ ecu: hasTable(ecuMap, table), file: hasTable(fileMap, table) }}
        origin={reference?.origins[table]}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={keys.undo}
        onRedo={keys.redo}
      />
      <div className="py-4 space-y-4">
      <ReferenceSection
        map={reference}
        cells={referenceCells}
        otherAxes={otherAxes}
        forceOpen={false}
        valueLabel={valueLabel}
        formatValue={formatValue}
        selection={sameSize ? selection : undefined}
        onSelectionChange={sameSize ? setSelection : undefined}
        onKeyDelegate={sameSize ? delegateKey : undefined}
      />

      <section>
        <h2 className="mb-2 px-5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Mapa em edição</h2>
        <EditableMapSection
          valueLabel={valueLabel}
          cells={cells}
          referenceCells={otherAxes ? null : referenceCells}
          rpmBreakpoints={axes.rpmBreakpoints}
          mapBreakpoints={axes.mapBreakpoints}
          onCellChange={(row, col, value) => keys.update(row, col, stored(value))}
          onBulkChange={changes => keys.bulk(changes.map(c => ({ ...c, value: stored(c.value) })))}
          formatValue={formatValue}
          formatTitleValue={formatTitleValue}
          selection={selection}
          onSelectionChange={setSelection}
          keyHandlerRef={editKeyRef}
        />
      </section>

      {children?.(selected)}
      </div>
    </div>
  )
}

const hasTable = (map: MapModel | null, table: TableId) => !!map && tableCells(map, table) !== null
