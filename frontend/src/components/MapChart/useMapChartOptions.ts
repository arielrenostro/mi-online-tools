import type { EChartsOption } from 'echarts'
import { MAP_AXES, type AxisNames } from './axisNames'

type RGB = [number, number, number]

const WARM_STOPS: RGB[] = [
  [59,  130, 246],
  [34,  197, 94],
  [234, 179, 8],
  [239, 68,  68],
]

function warmColor(t: number): string {
  const clamped = Math.max(0, Math.min(1, t))
  const seg     = clamped * (WARM_STOPS.length - 1)
  const i       = Math.min(Math.floor(seg), WARM_STOPS.length - 2)
  const frac    = seg - i
  const a = WARM_STOPS[i], b = WARM_STOPS[i + 1]
  const r  = Math.round(a[0] + (b[0] - a[0]) * frac)
  const g  = Math.round(a[1] + (b[1] - a[1]) * frac)
  const bl = Math.round(a[2] + (b[2] - a[2]) * frac)
  return `rgb(${r},${g},${bl})`
}

/** Índices de `labels` ordenados ascendentemente por valor. Identidade quando
 * `labels` já é ascendente (ex.: RPM) — sem efeito nesse caso. Usado para o
 * eixo X (category) sempre exibir os valores crescendo da esquerda pra
 * direita, independente da ordem em que o array de origem está armazenado
 * (`rowLabels`/MAP é descendente — ver `mapParser.ts`). Reexportado para
 * `MapChart.tsx` traduzir `dataIndex`/posição visual de volta pro índice
 * bruto nas interações de clique/arraste/seleção por caixa. */
export function xAxisIndexOrder(labels: number[]): number[] {
  return labels.map((_, i) => i).sort((a, b) => labels[a] - labels[b])
}

export function build2DOptions(
  data:          number[][],
  rowLabels:     number[],
  colLabels:     number[],
  orientation:   'map_x_rpm' | 'rpm_x_map',
  selectedCells: Set<string>,
  valueLabel:    string,
  axes:          AxisNames = MAP_AXES,
): EChartsOption {
  // map_x_rpm: X = RPM, one line per MAP row
  // rpm_x_map: X = MAP, one line per RPM column
  const xLabels      = orientation === 'map_x_rpm' ? colLabels : rowLabels
  const seriesLabels = orientation === 'map_x_rpm' ? rowLabels : colLabels
  const xName        = orientation === 'map_x_rpm' ? axes.colName : axes.rowName
  const seriesUnit   = orientation === 'map_x_rpm' ? axes.rowUnit : ''
  const rowTitle     = (v: number) => axes.rowTitle?.(v) ?? String(v)

  const xOrder       = xAxisIndexOrder(xLabels)
  const xLabelsSorted = xOrder.map(i => xLabels[i])

  const allVals = data.flat().filter((v): v is number => typeof v === 'number')
  const allMin  = allVals.length ? Math.min(...allVals) : 0
  const allMax  = allVals.length ? Math.max(...allVals) : 100
  const axisPad = (allMax - allMin) * 0.05

  // Cor por valor real de seriesLabels (kPa/RPM), não pelo índice da série —
  // fica correto independente da ordem do array (asc/desc).
  const seriesMin   = Math.min(...seriesLabels)
  const seriesMax   = Math.max(...seriesLabels)
  const seriesRange = seriesMax - seriesMin || 1

  const series: EChartsOption['series'] = seriesLabels.map((label, si) => {
    const color = warmColor((label - seriesMin) / seriesRange)

    const dataPoints = xOrder.map(xi => {
      const row = orientation === 'map_x_rpm' ? si : xi
      const col = orientation === 'map_x_rpm' ? xi : si
      const isSelected = selectedCells.has(`${row}:${col}`)
      return {
        value:      data[row]?.[col] ?? null,
        symbol:     'rect',
        symbolSize: isSelected ? 7 : 3,
        itemStyle:  isSelected ? { color: '#60a5fa' } : { color, opacity: 0.5 },
      }
    })

    return {
      type:       'line' as const,
      name:       `${orientation === 'map_x_rpm' ? rowTitle(label) : label}${seriesUnit}`,
      data:       dataPoints,
      smooth:    false,
      lineStyle: { color, width: 1.5 },
      itemStyle: { color },
    }
  })

  return {
    backgroundColor: '#111827',
    animation: false,
    grid: { top: 24, right: 16, bottom: 44, left: 56 },
    xAxis: {
      type:         'category',
      data:         xLabelsSorted.map(orientation === 'map_x_rpm' ? String : rowTitle),
      name:         xName,
      nameLocation: 'middle',
      nameGap:      28,
      nameTextStyle: { color: '#9ca3af', fontSize: 11 },
      axisLabel:    { color: '#9ca3af', fontSize: 9 },
      splitLine:    { lineStyle: { color: '#1f2937' } },
      axisLine:     { lineStyle: { color: '#374151' } },
    },
    yAxis: {
      type:      'value',
      name:      valueLabel,
      nameLocation: 'middle',
      nameGap:   40,
      nameTextStyle: { color: '#9ca3af', fontSize: 11 },
      axisLabel: { color: '#9ca3af', fontSize: 9 },
      splitLine: { lineStyle: { color: '#1f2937' } },
      axisLine:  { lineStyle: { color: '#374151' } },
      // 3 casas bastam para o lambda e evitam rótulos como 0.7690000001.
      min:       +(allMin - axisPad).toFixed(3),
      max:       +(allMax + axisPad).toFixed(3),
    },
    tooltip: {
      trigger:         'axis',
      backgroundColor: '#1f2937',
      borderColor:     '#374151',
      textStyle:       { color: '#f3f4f6', fontSize: 11 },
      formatter(params: any) {
        const pts = Array.isArray(params) ? params : [params]
        if (!pts.length) return ''
        const xi    = pts[0].dataIndex
        const xVal  = xLabelsSorted[xi]
        const head  = orientation === 'map_x_rpm'
          ? `<b>${axes.colName}:</b> ${xVal}`
          : `<b>${axes.rowShort}:</b> ${rowTitle(xVal)}${axes.rowUnit}`
        const rows  = pts
          .filter((p: any) => p.value != null)
          .map((p: any) => {
            const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${p.color};margin-right:4px"></span>`
            return `${dot}${p.seriesName}: <b>${p.value}</b>`
          })
          .join('<br/>')
        return `<div style="line-height:1.6">${head}<br/>${rows}</div>`
      },
    },
    series,
  }
}
