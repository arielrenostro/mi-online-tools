import { useState } from 'react'
import { Switch } from '@/components/Switch'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { TextField } from '@/components/ui/TextField'
import { alarmLimits, type SignalLimits } from '@/live/alarms/limits'
import { decimalText } from '@/live/alarms/summary'
import { SERIES_COLORS, seriesColors } from '@/live/dashboard/graph'
import type { WidgetDoc, WidgetType } from '@/live/dashboard/model'
import {
  applyFields, changeSignal, changeType, fieldKey, fieldsOf, GRAPH_FIELDS, initialFields, MAX_GRAPH_SIGNALS,
  setGraphSignals, validateWidget, type Field, type Fields,
} from '@/live/dashboard/options'
import { widgetRange } from '@/live/dashboard/scale'
import { DISPLAY_SIGNAL_DEFS } from '@/signals/signalRegistry'
import { useAlarmStore } from '@/store/alarmStore'
import { useSignalRangesStore, type SignalRangeOverrides } from '@/store/signalRangesStore'
import { TYPE_NAMES } from './TypeSheet'

const LABELS: Record<Field, string> = {
  min: 'Mínimo', max: 'Máximo', redlineMin: 'Limite baixo', redlineMax: 'Limite alto', decimals: 'Casas (0 a 3)',
}

/** O que vale com o campo vazio. */
function hint(field: Field, signal: string, overrides: SignalRangeOverrides, limits: SignalLimits): string {
  if (field === 'min' || field === 'max') return String(widgetRange(signal, {}, overrides)[field])
  if (field === 'decimals') return 'automático'
  const inherited = limits[signal]?.[field === 'redlineMin' ? 'low' : 'high']
  return inherited === undefined ? 'sem limite' : `do alarme: ${decimalText(inherited)}`
}

function SignalSelect({ label, value, exclude = [], onChange }: { label: string; value: string; exclude?: string[]; onChange(name: string): void }) {
  const names = DISPLAY_SIGNAL_DEFS.map(d => d.name).filter(n => !exclude.includes(n))
  return (
    <Select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
      {!value && <option value="">Escolher…</option>}
      {value && !names.includes(value) && <option value={value}>{value}</option>}
      {names.map(name => <option key={name} value={name}>{name}</option>)}
    </Select>
  )
}

export function WidgetOptionsScreen({ widget, onApply, onBack }: { widget: WidgetDoc; onApply(widget: WidgetDoc): void; onBack(): void }) {
  const overrides = useSignalRangesStore(s => s.overrides)
  const [draft, setDraft] = useState(widget)
  const [fields, setFields] = useState<Fields>(() => initialFields(widget))
  const [error, setError] = useState<string>()
  const graph = draft.type === 'GRAPH'
  const limits = alarmLimits(useAlarmStore(s => s.alarms))
  const colors = graph ? seriesColors(draft.signals, draft.options.signalRanges) : []

  /** Trocar tipo ou sinal pode apagar as opções; os campos acompanham. */
  function replace(next: WidgetDoc) {
    if (next === draft) return
    if (next.options !== draft.options) setFields(initialFields(next))
    setDraft(next)
    setError(undefined)
  }

  function setColor(signal: string, color: string) {
    const ranges = draft.options.signalRanges
    setDraft({ ...draft, options: { ...draft.options, signalRanges: { ...ranges, [signal]: { ...ranges?.[signal], color } } } })
  }

  function apply() {
    const result = applyFields(draft, fields)
    const problem = result ? validateWidget(result, overrides) : 'Há um campo que não é um número.'
    if (problem || !result) setError(problem ?? undefined)
    else onApply(result)
  }

  const inputs = (list: readonly Field[], signal: string, scope?: string) => (
    <div className="grid grid-cols-2 gap-2">
      {list.map(field => (
        <label key={field} className="flex flex-col gap-1 text-xs text-ink-secondary">
          {LABELS[field]}
          <TextField inputMode={field === 'decimals' ? 'numeric' : 'text'} placeholder={hint(field, signal, overrides, limits)}
                     value={fields[fieldKey(field, scope)] ?? ''}
                     onChange={e => { setFields({ ...fields, [fieldKey(field, scope)]: e.target.value }); setError(undefined) }} />
        </label>
      ))}
    </div>
  )

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <header className="flex flex-shrink-0 items-center justify-between gap-2 border-b border-surface-line bg-surface-elevated p-2">
        <Button variant="text" onClick={onBack}>Voltar</Button>
        <h2 className="text-sm font-semibold text-ink">Widget</h2>
        <Button onClick={apply}>Aplicar</Button>
      </header>
      <div className="flex-1 overflow-auto">
        <div className="mx-auto flex max-w-md flex-col gap-4 p-3">
          {error && <p role="alert" className="text-sm text-warning">{error}</p>}
          <label className="flex flex-col gap-1 text-xs text-ink-secondary">
            Tipo
            <Select value={draft.type} onChange={e => replace(changeType(draft, e.target.value as WidgetType))}>
              {(Object.keys(TYPE_NAMES) as WidgetType[]).map(type => <option key={type} value={type}>{TYPE_NAMES[type]}</option>)}
            </Select>
          </label>
          {draft.type !== 'INDICATOR' && (
            <div className="flex items-center justify-between gap-3 text-sm text-ink">
              Marcar picos
              <Switch label="Marcar picos" checked={!!draft.options.showPeak}
                      onChange={showPeak => setDraft({ ...draft, options: { ...draft.options, showPeak } })} />
            </div>
          )}
          {!graph && (
            <>
              <label className="flex flex-col gap-1 text-xs text-ink-secondary">
                Sinal
                <SignalSelect label="Sinal" value={draft.signals[0] ?? ''} onChange={name => replace(changeSignal(draft, name))} />
              </label>
              {inputs(fieldsOf(draft.type), draft.signals[0], undefined)}
            </>
          )}
          {graph && draft.signals.map((signal, i) => (
            <section key={signal} aria-label={signal} className="flex flex-col gap-2 rounded-control border border-surface-line p-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-ink">{signal}</h3>
                <Button variant="text" disabled={draft.signals.length === 1}
                        onClick={() => setDraft(setGraphSignals(draft, draft.signals.filter(s => s !== signal)))}>Remover</Button>
              </div>
              {inputs(GRAPH_FIELDS, signal, signal)}
              <div role="group" aria-label={`Cor de ${signal}`} className="flex flex-wrap gap-2">
                {SERIES_COLORS.map(color => (
                  <button key={color} type="button" aria-label={`Cor ${color}`} aria-pressed={colors[i] === color}
                          onClick={() => setColor(signal, color)} style={{ backgroundColor: color }}
                          className="h-9 w-9 rounded-full border-2 border-transparent aria-pressed:border-ink" />
                ))}
              </div>
            </section>
          ))}
          {graph && draft.signals.length < MAX_GRAPH_SIGNALS && (
            <SignalSelect label="Adicionar sinal" value="" exclude={draft.signals}
                          onChange={name => {
                            // Os campos já digitados dos outros sinais continuam.
                            setDraft(setGraphSignals(draft, [...draft.signals, name]))
                          }} />
          )}
        </div>
      </div>
    </div>
  )
}
