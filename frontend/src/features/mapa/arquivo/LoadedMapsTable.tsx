/** O que está carregado: cada tabela no arquivo, em edição e na ECU. */
import type { ReactNode } from 'react'
import { familyInfo, sharedOrigin, type MapInfo } from '@/utils/mapInfo'
import { TABLE_IDS, TABLE_NAMES } from '@/utils/mapImport'
import { FAMILIES, GROUP_NAMES, MOTOR_GROUP_IDS } from '@/utils/mapSettings'

const when = (at: number) => new Date(at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

const CELL = 'border-t border-gray-800 px-1.5 py-2.5 align-top font-normal [overflow-wrap:anywhere] sm:px-3 sm:py-3.5'
const EDIT = `${CELL} bg-accent/5`
const HEAD = 'px-1.5 py-2.5 align-top font-semibold sm:px-3'

function Detail({ children }: { children: ReactNode }) {
  return <span className="block text-xs font-normal text-gray-500">{children}</span>
}

/** Em tela estreita fica só a marca; o texto continua disponível para leitores de tela. */
function Mark({ has, label, detail }: { has: boolean; label: string; detail?: string | null }) {
  if (!has) return <span className="text-gray-600">—</span>
  return (
    <>
      <span aria-hidden className="text-connected">✓</span> <span className="sr-only sm:not-sr-only">{label}</span>
      {detail && <Detail>{detail}</Detail>}
    </>
  )
}

export function LoadedMapsTable({ info }: { info: MapInfo }) {
  const { grid, tables, groups } = info
  const rows = [
    ...TABLE_IDS.map(id => ({ id, name: TABLE_NAMES[id], t: tables[id] })),
    ...MOTOR_GROUP_IDS.map(id => ({ id, name: GROUP_NAMES[id], t: groups[id] })),
    ...FAMILIES.map(f => ({ id: f.id, name: f.name, t: familyInfo(f.groups.map(g => groups[g])) })),
    { id: 'pedal', name: GROUP_NAMES.pedal, t: groups.pedal },
  ]
  const file = sharedOrigin(tables, 'file')
  const ecu  = sharedOrigin(tables, 'ecu')

  return (
    <table className="w-full table-fixed border-collapse text-left text-[13px] text-gray-200 sm:text-sm">
      <thead>
        <tr>
          <th scope="col" className={`w-[24%] ${HEAD}`}>Tabela</th>
          <th scope="col" className={HEAD}>
            Arquivo
            {file && file !== 'mixed' && <Detail>importado em {when(file.at)}</Detail>}
          </th>
          <th scope="col" className={`bg-accent/5 ${HEAD}`}>Em edição</th>
          <th scope="col" className={HEAD}>
            ECU
            {ecu && ecu !== 'mixed' && <Detail>lida em {when(ecu.at)}</Detail>}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ id, name, t }) => {
          return (
            <tr key={id}>
              <th scope="row" className={`${CELL} text-gray-400`}>{name}</th>
              <td className={CELL}>
                <Mark has={!!t.file} label="no arquivo"
                  detail={file === 'mixed' && t.file ? `${t.file.fileName} · ${when(t.file.at)}` : null} />
              </td>
              <td className={EDIT}><Mark has={t.editing} label="pronta" /></td>
              <td className={CELL}>
                <Mark has={!!t.ecu} label="lida" detail={ecu === 'mixed' && t.ecu ? when(t.ecu.at) : null} />
              </td>
            </tr>
          )
        })}
        <tr>
          <th scope="row" className={`${CELL} text-gray-400`}>Origem</th>
          <td className={`${CELL} text-xs sm:text-sm`}>
            {file === null ? <span className="text-gray-600">não importado</span>
              : file === 'mixed' ? 'vários'
              : file.fileName}
          </td>
          <td className={EDIT}>
            {grid ? (
              <>
                {grid.rpmCount} × {grid.mapCount}
                <Detail>{grid.rpmMin}–{grid.rpmMax} rpm</Detail>
                <Detail>{grid.mapMin}–{grid.mapMax} kPa</Detail>
              </>
            ) : <span className="text-gray-600">vazia</span>}
          </td>
          <td className={CELL}>
            {ecu === null ? <span className="text-gray-600">não lida</span>
              : ecu === 'mixed' ? 'várias leituras'
              : 'referência'}
          </td>
        </tr>
      </tbody>
    </table>
  )
}
