/**
 * Uma curva: a mesma tabela dos mapas 16×16 com as colunas eixo e valor (colorido), e o gráfico
 * arrastável ao lado ou embaixo (capability `design-system`, "Curve table").
 */
import { useMemo, useState } from 'react'
import HeatmapTable, { heatColor } from '@/components/HeatmapTable'
import { FIELD, toRaw, toShown } from '@/utils/mapSettings'
import { selectionRect, type Selection, type CellChange } from '@/utils/mapEditOps'
import type { SettingsValues } from '@/types/map'
import { DragChart, type Draft, type Point } from './DragChart'
import { shownText } from './SettingsField'
import type { Settings } from './useSettings'

const CHART_HEIGHT = 300
/** A borda em volta da tabela: com ela, a tabela fica da altura do gráfico. */
const TABLE_BORDER = 2

interface Props {
  settings: Settings
  /** Nome para leitores de tela no gráfico. */
  title:    string
  xLabel:   string
  yLabel:   string
  /** Nome do eixo de valores no gráfico, com a unidade. */
  yName:    string
  xKeys:    string[]
  yKeys:    string[]
  /** Passo do arraste, na unidade da tela. */
  step?:    number
  yDomain?: (values: number[]) => [number, number]
}

/** Com folga em cima e embaixo; só vai abaixo de zero quando há valor negativo. */
function paddedDomain(values: number[]): [number, number] {
  const min = Math.min(...values), max = Math.max(...values)
  const pad = Math.max(1, (max - min) * 0.2)
  const low = Math.floor(min - pad)
  return [min >= 0 ? Math.max(0, low) : low, Math.ceil(max + pad)]
}

/** As mudanças da tabela (linha = ponto, coluna 0 = eixo, 1 = valor) nos campos da curva. */
export const curvePatch = (changes: CellChange[], columns: [string[], string[]]): SettingsValues =>
  Object.fromEntries(changes.map(c => {
    const key = columns[c.col][c.row]
    return [key, toRaw(FIELD[key], c.value)]
  }))

export function CurveView({ settings, title, xLabel, yLabel, yName, xKeys, yKeys, step = 1, yDomain = paddedDomain }: Props) {
  const [selection, setSelection] = useState<Selection>({ anchor: { r: 0, c: 1 }, selEnd: null })
  const [focusToken, setFocusToken] = useState(0)
  const values = settings.values!
  const columns: [string[], string[]] = [xKeys, yKeys]
  const curve = (v: SettingsValues): Point[] =>
    xKeys.map((key, i) => [toShown(FIELD[key], v[key]), toShown(FIELD[yKeys[i]], v[yKeys[i]])])

  const points = curve(values)
  const refPoints = settings.reference ? curve(settings.reference) : null
  const all = [...points, ...(refPoints ?? [])]
  const xs = all.map(p => p[0])
  const cells = useMemo(
    () => xKeys.map((key, i) => [toShown(FIELD[key], values[key]), toShown(FIELD[yKeys[i]], values[yKeys[i]])]),
    [values, xKeys, yKeys],
  )

  /** Um passo de desfazer por chamada. */
  const change = (changes: CellChange[]) => settings.setMany(curvePatch(changes, columns))

  const shape = (draft: Draft | null) => {
    const line = points.map(([x, y], i): Point => [x, draft?.index === i ? draft.value : y])
    return { line, handles: line }
  }

  const table = (
    <HeatmapTable
      cells={cells}
      rowHeaders={[]}
      colHeaders={[0, 1]}
      hideRowHeader
      axisColumns={1}
      colTitles={[xLabel, yLabel]}
      colorScale="warm"
      readOnly={!settings.editing}
      cellWidth={100}
      height={CHART_HEIGHT - TABLE_BORDER}
      selection={selection}
      onSelectionChange={setSelection}
      focusToken={focusToken}
      onCellChange={(row, col, value) => change([{ row, col, value }])}
      // Um eixo interpolado ou ajustado em bloco fica em unidades inteiras.
      onBulkChange={changes => change(changes.map(c => (c.col === 0 ? { ...c, value: Math.round(c.value) } : c)))}
      formatValue={v => (v === null ? '—' : String(v).replace('.', ','))}
      cellIssue={(row, col) => settings.issues[columns[col][row]]?.message}
      cellExtra={(row, col) => {
        const key = columns[col][row]
        const ref = settings.reference?.[key]
        return settings.editing && ref !== undefined && ref !== values[key] && (
          <button
            type="button" title={`Referência: ${shownText(FIELD[key], ref)} (copiar)`}
            className="absolute right-0.5 top-1/2 -translate-y-1/2 rounded bg-gray-900/80 px-0.5 text-[9px] leading-tight text-accent underline"
            onMouseDown={e => e.stopPropagation()} onClick={() => settings.set(key, ref)}
          >
            {shownText(FIELD[key], ref)}
          </button>
        )
      }}
    />
  )

  const own = points.map(p => p[1])
  const color = (_: number, y: number) => heatColor(y, Math.min(...own), Math.max(...own))
  const rows = selectionRect(selection)

  // A tabela ocupa só o que precisa; o gráfico fica com o resto, ou vai para baixo.
  return (
    <div className="flex flex-wrap items-start gap-3">
      <div className="max-w-full shrink-0">{table}</div>
      <div className={`min-w-0 max-w-3xl flex-1 basis-72 ${settings.editing ? 'lg:mt-[2.375rem]' : ''}`}>
        <DragChart
          title={title} xName={xLabel} yName={yName} height={CHART_HEIGHT}
          xDomain={[Math.min(...xs), Math.max(Math.max(...xs), Math.min(...xs) + 1)]}
          xTicks={points.map(p => p[0])}
          yDomain={yDomain(all.map(p => p[1]))}
          shape={shape} refLine={refPoints} axis="y" step={step} disabled={!settings.editing}
          colorOf={color}
          selected={i => !!rows && i >= rows.r0 && i <= rows.r1}
          // Como nos mapas: escolher no gráfico leva o teclado para a tabela.
          onSelect={i => { setSelection({ anchor: { r: i, c: 1 }, selEnd: null }); setFocusToken(t => t + 1) }}
          onBoxSelect={indices => {
            setSelection({ anchor: { r: Math.min(...indices), c: 1 }, selEnd: { r: Math.max(...indices), c: 1 } })
            setFocusToken(t => t + 1)
          }}
          onCommit={(i, value) => change([{ row: i, col: 1, value }])}
        />
      </div>
    </div>
  )
}
