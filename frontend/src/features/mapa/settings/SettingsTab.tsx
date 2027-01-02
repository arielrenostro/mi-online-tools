/** Moldura das abas de ajustes: a barra do mapa e os blocos. */
import type { ReactNode } from 'react'
import { useMapStore } from '@/store/mapStore'
import { MapToolbar } from '../MapToolbar'
import type { SettingsGroupId } from '@/types/map'
import type { Settings } from './useSettings'

export function Block({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-700 bg-gray-900 p-4">
      {title && <h3 className="mb-3 text-sm font-semibold text-gray-200">{title}</h3>}
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}

/** Curva com gráfico: sem cartão, como o "Mapa em edição" dos mapas 16×16. */
export function CurveSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">{title}</h3>
      {children}
    </section>
  )
}

export function SettingsTab({ group, settings, children, grid = false }: {
  group: SettingsGroupId; settings: Settings; children: ReactNode
  /** Com uma grade 16×16: a largura e o espaçamento das abas de tabela; cada bloco cuida das suas margens. */
  grid?: boolean
}) {
  const canUndo = useMapStore(s => (s.settingsHistory[group]?.length ?? 0) > 0)
  const canRedo = useMapStore(s => (s.settingsFuture[group]?.length ?? 0) > 0)
  return (
    <div className={`mx-auto ${grid ? 'max-w-screen-2xl' : 'max-w-screen-xl'}`}>
      <MapToolbar
        groups={[group]} source={settings.source} available={settings.available} origin={settings.origin}
        canUndo={canUndo} canRedo={canRedo}
        onUndo={() => useMapStore.getState().undoSettings(group)} onRedo={() => useMapStore.getState().redoSettings(group)}
      />
      <div className={`flex flex-col gap-4 py-4 ${grid ? '' : 'px-3 sm:px-5'}`}>{children}</div>
    </div>
  )
}
