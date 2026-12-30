import { getSignalDef } from '@/signals/signalRegistry'
import { resolveRange, type SignalRange, type SignalRangeOverrides } from '@/store/signalRangesStore'
import type { WidgetOptions } from './model'

export const NO_DATA = '--'

const FALLBACK: SignalRange = { min: 0, max: 100 }

/** A opção do widget, senão a faixa de Ajustes, senão o padrão do sinal; cada extremo por si. */
export function widgetRange(signal: string, options: WidgetOptions, overrides: SignalRangeOverrides): SignalRange {
  const base = resolveRange(signal, overrides) ?? FALLBACK
  return { min: options.min ?? base.min, max: options.max ?? base.max }
}

export function fraction(value: number, { min, max }: SignalRange): number {
  if (!(max > min)) return 0
  return Math.min(1, Math.max(0, (value - min) / (max - min)))
}

/** Onde termina a zona baixa e onde começa a alta, em frações da faixa. */
export function limitZones(range: SignalRange, min?: number, max?: number): { lowEnd?: number; highStart?: number } {
  return {
    ...(min !== undefined && { lowEnd: fraction(min, range) }),
    ...(max !== undefined && { highStart: fraction(max, range) }),
  }
}

export function atLimit(value: number, min?: number, max?: number): boolean {
  return (max !== undefined && value >= max) || (min !== undefined && value <= min)
}

/** O valor formatado como no resto do app, sem a unidade (ela fica no rótulo do widget). */
export function valueText(signal: string, value: number | undefined, decimals?: number): string {
  const def = getSignalDef(signal)
  if (!def || value === undefined) return NO_DATA
  if (decimals !== undefined) return value.toFixed(decimals)
  const text = def.format(value)
  return def.unit && text.endsWith(def.unit) ? text.slice(0, -def.unit.length).trim() : text
}
