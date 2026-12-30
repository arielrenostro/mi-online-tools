import type { TelemetryFeed } from '@/live/dashboard/feed'
import type { DashboardDoc, WidgetType } from '@/live/dashboard/model'
import { BarWidget } from './BarWidget'
import { GaugeWidget } from './GaugeWidget'
import { GraphWidget } from './GraphWidget'
import { IndicatorWidget } from './IndicatorWidget'
import { NumericWidget } from './NumericWidget'
import type { WidgetProps } from './types'

const WIDGETS: Record<WidgetType, (props: WidgetProps) => JSX.Element> = {
  NUMERIC: NumericWidget,
  GAUGE: GaugeWidget,
  BAR: BarWidget,
  GRAPH: GraphWidget,
  INDICATOR: IndicatorWidget,
}

/** Grade de células iguais que ocupa todo o espaço do pai, sem rolar. */
export function DashboardGrid({ doc, feed, active }: { doc: DashboardDoc; feed: TelemetryFeed; active: boolean }) {
  if (!doc.widgets.length) {
    return <div className="flex h-full items-center justify-center text-ink-secondary">sem widgets</div>
  }
  return (
    <div className="grid h-full w-full gap-1"
         style={{ gridTemplateColumns: `repeat(${doc.columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${doc.rows}, minmax(0, 1fr))` }}>
      {doc.widgets.filter(w => w.col < doc.columns && w.row < doc.rows).map(widget => {
        const Widget = WIDGETS[widget.type]
        return (
          <div key={widget.id} className="min-h-0 min-w-0"
               style={{
                 gridColumn: `${widget.col + 1} / span ${Math.min(widget.colSpan, doc.columns - widget.col)}`,
                 gridRow: `${widget.row + 1} / span ${Math.min(widget.rowSpan, doc.rows - widget.row)}`,
               }}>
            <Widget widget={widget} feed={feed} active={active} />
          </div>
        )
      })}
    </div>
  )
}
