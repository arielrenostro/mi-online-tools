import type { SettingsGroupId } from '@/types/map'
import { itemFromPath } from './subjects'

export type UndoTarget = 've' | 'ignition' | 'lambda' | 'motor' | SettingsGroupId

/**
 * Tabela que os atalhos de undo/redo afetam na rota atual: a tabela editável da aba em exibição.
 * Abas sem tabela editável (Geral) retornam null — os atalhos não fazem nada.
 */
export function undoTargetForPath(pathname: string): UndoTarget | null {
  const item = itemFromPath(pathname)?.item
  const own = item?.curve ?? item?.boost
  if (own) return own
  const segment = pathname.replace(/\/+$/, '').split('/').pop()
  if (segment === 've' || segment === 'ignition' || segment === 'lambda') return segment
  if (segment === 'acelerador') return 'pedal'
  return segment === 'motor' ? 'motor' : null
}
