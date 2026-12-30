import type { Orientation } from './model'

/** Largura sobre altura da tela deste aparelho na orientação do painel. */
export function previewRatio(orientation: Orientation, width: number, height: number): number {
  const short = Math.min(width, height)
  const long = Math.max(width, height)
  return orientation === 'PORTRAIT' ? short / long : long / short
}
