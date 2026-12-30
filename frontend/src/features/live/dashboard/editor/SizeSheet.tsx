import { Button } from '@/components/ui/Button'
import { fits, nudge, type Rect } from '@/live/dashboard/edit'
import type { DashboardDoc, WidgetDoc } from '@/live/dashboard/model'
import { Sheet, Stepper } from './Sheet'

const FIELDS: [keyof Rect, string, (value: number) => number][] = [
  ['col', 'Coluna', v => v + 1],
  ['row', 'Linha', v => v + 1],
  ['colSpan', 'Largura', v => v],
  ['rowSpan', 'Altura', v => v],
]

interface Props {
  doc: DashboardDoc
  widget: WidgetDoc
  onChange(widget: WidgetDoc): void
  onBack(): void
  onApply(): void
}

export function SizeSheet({ doc, widget, onChange, onBack, onApply }: Props) {
  const allowed = (field: keyof Rect, delta: 1 | -1) => fits(doc, nudge(widget, field, delta), widget.id)
  return (
    <Sheet title="Tamanho e posição">
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-x-6">
        {FIELDS.map(([field, label, shown]) => (
          <Stepper key={field} label={label} value={shown(widget[field])}
                   canDecrease={allowed(field, -1)} canIncrease={allowed(field, 1)}
                   onStep={delta => onChange({ ...widget, ...nudge(widget, field, delta) })} />
        ))}
      </div>
      {/* Preso embaixo: deitado, a folha rola e os botões não podem sumir. */}
      <div className="sticky -bottom-3 -mb-3 flex justify-end gap-2 bg-surface-elevated py-2">
        <Button variant="secondary" onClick={onBack}>Voltar</Button>
        <Button onClick={onApply}>Aplicar</Button>
      </div>
    </Sheet>
  )
}
