import { Button } from '@/components/ui/Button'
import type { WidgetType } from '@/live/dashboard/model'
import { Sheet } from './Sheet'

export const TYPE_NAMES: Record<WidgetType, string> = {
  NUMERIC: 'Valor', GAUGE: 'Gauge', BAR: 'Barra', GRAPH: 'Gráfico', INDICATOR: 'Indicador',
}

export function TypeSheet({ onPick, onBack }: { onPick(type: WidgetType): void; onBack(): void }) {
  return (
    <Sheet title="Tipo de widget">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(TYPE_NAMES) as WidgetType[]).map(type => (
          <Button key={type} variant="secondary" className="flex-1" onClick={() => onPick(type)}>{TYPE_NAMES[type]}</Button>
        ))}
      </div>
      <div className="flex justify-end">
        <Button variant="text" onClick={onBack}>Voltar</Button>
      </div>
    </Sheet>
  )
}
