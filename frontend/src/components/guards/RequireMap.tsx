import { Link } from 'react-router-dom'
import { editTables, useMapStore } from '@/store/mapStore'
import { useSessionStore } from '@/store/sessionStore'
import { SessionRestoringSpinner } from './SessionRestoringSpinner'
import { mapNotice, tableCells } from '@/utils/mapImport'
import { EcuReadButton } from '@/features/mapa/EcuRead'
import { GROUP_NAMES, isCurve } from '@/utils/mapSettings'
import type { SettingsGroupId, TableId } from '@/types/map'

interface Props {
  table:    TableId
  children: React.ReactNode
}

function NoMapNotice({ title, message, children }: { title: string; message: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6 py-16">
      <div>
        <h2 className="text-xl font-semibold text-gray-300">{title}</h2>
        <p className="text-sm text-gray-500 mt-1">{message}</p>
      </div>
      <Link
        to="/mapa/arquivo"
        className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-surface text-sm font-medium transition-colors"
      >
        Ir para Geral
      </Link>
      {children}
    </div>
  )
}

export function RequireMap({ table, children }: Props) {
  const isRestoring = useSessionStore((s) => s.isRestoring)
  const loaded   = useMapStore((s) => !!(s.fileMap || s.ecuMap || s.axes || s.fileSettings || s.ecuSettings))
  const hasTable = useMapStore((s) =>
    !!editTables(s)[table] || [s.fileMap, s.ecuMap].some(map => !!map && !!tableCells(map, table)))

  if (isRestoring) return <SessionRestoringSpinner />
  const notice = mapNotice(loaded, hasTable, table)
  if (notice) return <NoMapNotice {...notice}><EcuReadButton tables={[table]} /></NoMapNotice>
  return <>{children}</>
}

export function RequireSettings({ group, children }: { group: SettingsGroupId; children: React.ReactNode }) {
  const isRestoring = useSessionStore((s) => s.isRestoring)
  const has = useMapStore((s) =>
    !!(s.editSettings[group] || s.fileSettings?.values[group] || s.ecuSettings?.values[group]))

  if (isRestoring) return <SessionRestoringSpinner />
  if (has) return <>{children}</>
  return (
    <NoMapNotice
      title={isCurve(group) ? `Curva "${GROUP_NAMES[group]}" não carregada` : `Ajustes de ${GROUP_NAMES[group]} não carregados`}
      message={`Importe um arquivo CSV da MasterInjection na aba Geral, ou leia da ECU, para usar esta ${isCurve(group) ? 'curva' : 'seção'}.`}
    >
      <EcuReadButton tables={[]} groups={[group]} />
    </NoMapNotice>
  )
}
