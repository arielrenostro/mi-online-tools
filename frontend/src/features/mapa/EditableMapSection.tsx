import { useMemo } from 'react'
import MapWithChart from '@/components/MapWithChart'
import type { Selection } from '@/utils/mapEditOps'
import { formatCellDiffTitle } from '@/utils/mapDiff'

interface Props {
  /** Nome da tabela no eixo de valores do gráfico. */
  valueLabel?:    string
  cells:          number[][]
  /** A referência escolhida, quando os pontos são os mesmos: marca as diferenças e vai no hover. */
  referenceCells: number[][] | null
  rpmBreakpoints: number[]
  mapBreakpoints: number[]
  onCellChange:   (row: number, col: number, value: number) => void
  onBulkChange:   (changes: { row: number; col: number; value: number }[]) => void
  formatValue?:   (v: number | boolean | null) => string
  /** Formato dos valores no hover (original/atual); padrão: o mesmo da tabela. */
  formatTitleValue?: (v: number) => string
  onUndo?:        () => void
  onRedo?:        () => void
  canUndo?:       boolean
  canRedo?:       boolean
  selection?:         Selection
  onSelectionChange?: (selection: Selection) => void
  keyHandlerRef?:    { current: ((e: React.KeyboardEvent) => void) | null }
}

export default function EditableMapSection({
  cells, referenceCells, rpmBreakpoints, mapBreakpoints,
  onCellChange, onBulkChange, formatValue, formatTitleValue,
  onUndo, onRedo, canUndo, canRedo,
  selection, onSelectionChange, keyHandlerRef, valueLabel,
}: Props) {
  const modifiedCells = useMemo<Set<string>>(() => {
    const s = new Set<string>()
    if (!referenceCells) return s
    for (let r = 0; r < cells.length; r++) {
      for (let c = 0; c < cells[r].length; c++) {
        if (cells[r][c] !== referenceCells[r]?.[c]) s.add(`${r}:${c}`)
      }
    }
    return s
  }, [cells, referenceCells])

  const fmt = formatValue ?? (v => v === null ? '—' : String(v as number))
  const fmtTitle = formatTitleValue ?? ((v: number) => fmt(v))

  // Hover de cada célula: valor original, atual e a diferença em percentual (VE, Ignição e Lambda).
  const cellTitle = (row: number, col: number) => {
    const original = referenceCells?.[row]?.[col]
    const current  = cells[row]?.[col]
    if (original === undefined || current === undefined) return undefined
    return formatCellDiffTitle(original, current, fmtTitle)
  }

  return (
    <section className="px-5 pb-4">
      <MapWithChart
        valueLabel={valueLabel}
        cells={cells}
        rowHeaders={mapBreakpoints}
        colHeaders={rpmBreakpoints}
        colorScale="warm"
        readOnly={false}
        onCellChange={onCellChange}
        onBulkChange={onBulkChange}
        modifiedCells={modifiedCells}
        formatValue={fmt}
        cellTitle={cellTitle}
        onUndo={onUndo}
        onRedo={onRedo}
        canUndo={canUndo}
        canRedo={canRedo}
        selection={selection}
        onSelectionChange={onSelectionChange}
        keyHandlerRef={keyHandlerRef}
      />
    </section>
  )
}
