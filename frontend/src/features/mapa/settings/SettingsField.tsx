/** Um campo de ajuste: valor na unidade da tela, −/+, erro no próprio campo e a referência. */
import { useEffect, useState } from 'react'
import { FIELD, toRaw, toShown, type SettingsField as Field } from '@/utils/mapSettings'
import type { Settings } from './useSettings'

export const shownText = (f: Field, raw: number) => String(toShown(f, raw)).replace('.', ',')

interface Props {
  settings: Settings
  name:     string
  /** Rótulo visível; padrão: o do campo. */
  label?:   string
  /** Passo dos botões −/+ na unidade da tela; ausente = sem botões. */
  step?:    number
  /** Célula de tabela: o campo preenche a célula, sem caixa própria. */
  compact?: boolean
}

const STEP_CLASS = 'min-h-touch-dense min-w-[2.25rem] rounded-control border border-gray-700 text-ink disabled:opacity-40'

export function SettingsField({ settings, name, label, step, compact = false }: Props) {
  const f = FIELD[name]
  const raw = settings.values![name]
  const ref = settings.reference?.[name]
  const issue = settings.issues[name]
  const [text, setText] = useState(() => shownText(f, raw))
  useEffect(() => setText(shownText(f, raw)), [f, raw])

  function commit() {
    const shown = Number(text.trim().replace(',', '.'))
    if (text.trim() === '' || !Number.isFinite(shown)) return setText(shownText(f, raw))
    const next = toRaw(f, shown)
    settings.set(name, next)
    setText(shownText(f, next))
  }

  const nudge = (dir: 1 | -1) => settings.set(name, toRaw(f, Number((toShown(f, raw) + dir * step!).toFixed(1))))
  const title = label ?? f.label

  // Na tabela a própria célula é o campo: sem caixa, e o estado pinta a célula.
  const color = compact
    ? `h-touch-dense w-full bg-transparent text-center font-mono tabular-nums ring-inset focus:outline-none focus:ring-2 enabled:hover:bg-surface-line ${
        issue?.level === 'error' ? 'bg-danger/10 ring-2 ring-danger focus:ring-danger'
          : issue ? 'bg-warning/10 ring-2 ring-warning focus:ring-warning' : 'focus:ring-accent'}`
    : `min-h-touch-dense w-24 rounded-control border bg-surface-line text-right ${
        issue?.level === 'error' ? 'border-danger' : issue ? 'border-warning' : 'border-gray-700'}`
  const refButton = settings.editing && ref !== undefined && ref !== raw && (
    <button type="button" className="text-xs text-accent underline" title="Copiar o valor da referência" onClick={() => settings.set(name, ref)}>
      ref {shownText(f, ref)}
    </button>
  )

  return (
    <div className={compact ? 'group relative min-w-0' : 'flex flex-wrap items-center gap-2'}>
      {!compact && <span className="w-full flex-shrink-0 text-sm text-gray-400 sm:w-32">{title}</span>}
      {/* Botões, valor e unidade não quebram de linha. */}
      <div className={compact ? 'contents' : 'flex items-center gap-2'}>
      {step !== undefined && (
        <button type="button" className={STEP_CLASS} aria-label={`Diminuir ${title}`} disabled={!settings.editing} onClick={() => nudge(-1)}>−</button>
      )}
      <input
        type="text"
        inputMode="decimal"
        aria-label={f.unit ? `${f.label} (${f.unit})` : f.label}
        aria-invalid={issue?.level === 'error'}
        value={text}
        disabled={!settings.editing}
        onChange={e => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === 'Enter') commit()
          if (e.key === 'Escape') setText(shownText(f, raw))
        }}
        className={`px-2 text-ink disabled:text-ink-secondary ${color}`}
      />
      {step !== undefined && (
        <button type="button" className={STEP_CLASS} aria-label={`Aumentar ${title}`} disabled={!settings.editing} onClick={() => nudge(1)}>+</button>
      )}
      {!compact && f.unit && <span className="text-sm text-gray-500">{f.unit}</span>}
      {!compact && <span className="w-14 shrink-0">{refButton}</span>}
      </div>
      {/* O lugar do "ref" fica reservado: nada se mexe quando o valor passa a diferir. */}
      {compact && settings.reference && <span className="block h-5 text-center leading-5">{refButton}</span>}
      {issue && (
        <span
          className={`text-xs ${issue.level === 'error' ? 'text-danger' : 'text-warning'} ${compact
            // Na célula estreita o motivo flutua enquanto ela está em foco, sem esticar a linha.
            ? 'pointer-events-none absolute left-1/2 top-full z-10 hidden w-44 -translate-x-1/2 rounded-control border border-gray-700 bg-surface-elevated px-2 py-1 text-center font-sans shadow-lg group-focus-within:block group-hover:block'
            : 'block w-full'}`}
        >
          {issue.message}
        </span>
      )}
    </div>
  )
}
