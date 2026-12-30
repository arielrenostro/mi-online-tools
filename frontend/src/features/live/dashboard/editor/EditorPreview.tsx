import { useEffect, useState } from 'react'
import { DashboardGrid } from '@/features/live/dashboard/DashboardGrid'
import { alarmLimits } from '@/live/alarms/limits'
import { now } from '@/live/dashboard/clock'
import { createPreviewFeed, DEMO_STEP_MS, previewFrame } from '@/live/dashboard/demo'
import { widgetAt } from '@/live/dashboard/edit'
import type { DashboardDoc, WidgetDoc } from '@/live/dashboard/model'
import { previewRatio } from '@/live/dashboard/preview'
import { useAlarmStore } from '@/store/alarmStore'

interface Props {
  doc: DashboardDoc
  selected?: string
  highlighted?: string[]
  onCell(col: number, row: number): void
  onWidget(id: string): void
}

const area = (w: WidgetDoc) => ({ gridColumn: `${w.col + 1} / span ${w.colSpan}`, gridRow: `${w.row + 1} / span ${w.rowSpan}` })

/** O painel com a proporção da orientação dele, com dados de demonstração e uma camada de toque por cima. */
export function EditorPreview({ doc, selected, highlighted = [], onCell, onWidget }: Props) {
  const [feed] = useState(() => {
    const preview = createPreviewFeed(now())
    preview.setLimits(alarmLimits(useAlarmStore.getState().alarms))
    return preview
  })
  const ratio = previewRatio(doc.orientation, window.screen.width, window.screen.height)

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return
      const t = now()
      feed.push(previewFrame(t), t)
    }, DEMO_STEP_MS)
    return () => clearInterval(timer)
  }, [feed])

  const template = { gridTemplateColumns: `repeat(${doc.columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${doc.rows}, minmax(0, 1fr))` }
  const empty = []
  for (let row = 0; row < doc.rows; row++) {
    for (let col = 0; col < doc.columns; col++) if (!widgetAt(doc, col, row)) empty.push({ col, row })
  }

  return (
    <div className="min-h-0 flex-1 p-2">
      <div className="flex h-full w-full items-center justify-center [container-type:size]">
        <div className="relative" style={{ width: `min(100cqw, ${ratio * 100}cqh)`, aspectRatio: `${ratio}` }}>
          {doc.widgets.length > 0 && (
            // Os widgets guardam a configuração ao montar: qualquer mudança monta a grade de novo.
            <div className="absolute inset-0"><DashboardGrid key={JSON.stringify(doc)} doc={doc} feed={feed} active /></div>
          )}
          <div className="absolute inset-0 grid gap-1" style={template}>
            {empty.map(({ col, row }) => (
              <button key={`${col}-${row}`} type="button" aria-label="Adicionar widget" onClick={() => onCell(col, row)}
                      style={{ gridColumn: col + 1, gridRow: row + 1 }}
                      className="min-h-0 min-w-0 rounded-control border border-dashed border-gray-700 text-ink-label">+</button>
            ))}
            {doc.widgets.map(w => (
              <button key={w.id} type="button" aria-label={`${w.signals.join(' e ')}, coluna ${w.col + 1}, linha ${w.row + 1}`}
                      aria-pressed={w.id === selected} onClick={() => onWidget(w.id)} style={area(w)}
                      className={`min-h-0 min-w-0 rounded-control border-2 ${
                        highlighted.includes(w.id) ? 'border-warning bg-warning/20' : w.id === selected ? 'border-accent' : 'border-transparent'
                      }`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
