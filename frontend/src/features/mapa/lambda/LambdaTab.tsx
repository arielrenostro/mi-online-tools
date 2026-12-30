import { EcuReadButton } from '@/features/mapa/EcuRead'
import { useMemo } from 'react'
import { useMapStore } from '@/store/mapStore'
import OriginalMapSection from '@/features/mapa/OriginalMapSection'
import EditableMapSection from '@/features/mapa/EditableMapSection'
import { useMapSelection } from '@/features/mapa/useMapSelection'

const SCALE = 1000

function fmtLambda(v: number | boolean | null): string {
  if (v === null) return '—'
  return (v as number).toFixed(2)
}

/** O hover mostra 3 casas: com 2 (como na tabela) diferenças pequenas pareceriam iguais. */
const fmtLambdaTitle = (v: number) => v.toFixed(3)

export function LambdaTab() {
  const originalMap       = useMapStore(s => s.originalMap)
  const editableLambdaMap = useMapStore(s => s.editableLambdaMap)
  const updateLambdaCell  = useMapStore(s => s.updateLambdaCell)
  const bulkUpdateLambda  = useMapStore(s => s.bulkUpdateLambdaCells)
  const resetLambda       = useMapStore(s => s.resetLambda)
  const isDirtyLambda     = useMapStore(s => s.isDirtyLambda)
  const undoLambda        = useMapStore(s => s.undoLambda)
  const redoLambda        = useMapStore(s => s.redoLambda)
  const canUndo           = useMapStore(s => s.historyLambda.length > 0)
  const canRedo           = useMapStore(s => s.futureLambda.length > 0)

  const displayOriginalLambda = useMemo(
    () => originalMap?.lambdaCells?.map(row => row.map(v => v / SCALE)) ?? [],
    [originalMap],
  )

  const displayLambdaMap = useMemo(
    () => editableLambdaMap?.map(row => row.map(v => v / SCALE)) ?? null,
    [editableLambdaMap],
  )

  const { selection, setSelection, editKeyRef, delegateKey } = useMapSelection()

  if (!originalMap?.lambdaCells || !displayLambdaMap) return null

  function handleCellChange(row: number, col: number, value: number) {
    updateLambdaCell(row, col, Math.round(value * SCALE))
  }

  function handleBulkChange(changes: { row: number; col: number; value: number }[]) {
    bulkUpdateLambda(changes.map(ch => ({ ...ch, value: Math.round(ch.value * SCALE) })))
  }

  return (
    <div className="max-w-screen-2xl mx-auto py-4 space-y-4">
      <div className="flex justify-end px-4"><EcuReadButton tables={['lambda']} /></div>
      <OriginalMapSection
        cells={displayOriginalLambda}
        rpmBreakpoints={originalMap.rpmBreakpoints}
        mapBreakpoints={originalMap.mapBreakpoints}
        valueLabel="Lambda"
        selection={selection}
        onSelectionChange={setSelection}
        onKeyDelegate={delegateKey}
        formatValue={fmtLambda}
      />
      <EditableMapSection
        cells={displayLambdaMap}
        originalCells={displayOriginalLambda}
        rpmBreakpoints={originalMap.rpmBreakpoints}
        mapBreakpoints={originalMap.mapBreakpoints}
        valueLabel="Lambda"
        selection={selection}
        onSelectionChange={setSelection}
        keyHandlerRef={editKeyRef}
        isDirty={isDirtyLambda}
        onCellChange={handleCellChange}
        onBulkChange={handleBulkChange}
        onReset={resetLambda}
        formatValue={fmtLambda}
        formatTitleValue={fmtLambdaTitle}
        onUndo={undoLambda}
        onRedo={redoLambda}
        canUndo={canUndo}
        canRedo={canRedo}
      />
    </div>
  )
}
