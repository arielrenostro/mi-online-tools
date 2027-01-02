import { FIELD, IDLE_POINTS, idleCltKey, idleRpmKey, toRaw, toShown } from '@/utils/mapSettings'
import type { SettingsValues } from '@/types/map'
import { DragChart, type Draft, type Point } from './DragChart'
import { SettingsField } from './SettingsField'
import { Block, SettingsTab } from './SettingsTab'
import { useSettings, type Settings } from './useSettings'

const POINTS = Array.from({ length: IDLE_POINTS }, (_, i) => i)
const idleCurve = (values: SettingsValues): Point[] =>
  POINTS.map(i => [toShown(FIELD[idleCltKey(i)], values[idleCltKey(i)]), values[idleRpmKey(i)]])

// Mesmo vocabulário das tabelas de mapa: cabeçalho elevado, linhas finas e valores monoespaçados.
const GRID = 'w-full table-fixed border-separate border-spacing-0 text-sm'
const HEAD = 'border-b border-r border-gray-700 bg-gray-800 px-3 py-2 font-mono text-xs font-semibold text-gray-300'
const CELL = 'border-b border-r border-gray-700 p-0 align-top'
const FRAME = 'border-l border-t border-gray-700'
const COLUMNS = [
  { title: 'CLT (°C)', key: idleCltKey },
  { title: 'RPM', key: idleRpmKey },
]

/** No computador uma coluna por ponto; no celular a tabela é transposta, com duas colunas. */
function IdleTable({ settings }: { settings: Settings }) {
  return (
    <>
      <div className={`hidden lg:block ${FRAME}`}>
      <table className={GRID}>
        <tbody>
          {COLUMNS.map(column => (
            <tr key={column.title}>
              <th scope="row" className={`${HEAD} w-24 text-left`}>{column.title}</th>
              {POINTS.map(i => (
                <td key={i} className={CELL}><SettingsField settings={settings} name={column.key(i)} compact /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <div className={`lg:hidden ${FRAME}`}>
      <table className={GRID}>
        <thead>
          <tr>{COLUMNS.map(column => <th key={column.title} scope="col" className={HEAD}>{column.title}</th>)}</tr>
        </thead>
        <tbody>
          {POINTS.map(i => (
            <tr key={i}>
              {COLUMNS.map(column => (
                <td key={column.title} className={CELL}><SettingsField settings={settings} name={column.key(i)} compact /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  )
}

export function RpmTab() {
  const settings = useSettings('rpm')
  if (!settings.values) return null

  const curve = idleCurve(settings.values)
  const refCurve = settings.reference && idleCurve(settings.reference)
  const all = [...curve, ...(refCurve ?? [])]
  const temps = all.map(p => p[0])
  const rpms = all.map(p => p[1])
  const shape = (draft: Draft | null) => {
    const points = curve.map(([x, y], i): Point => [x, draft?.index === i ? draft.value : y])
    return { line: points, handles: points }
  }

  return (
    <SettingsTab group="rpm" settings={settings}>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,29rem)_minmax(0,1fr)]">
        <Block title="Limites">
          <SettingsField settings={settings} name="shiftLight" step={50} />
          <SettingsField settings={settings} name="maxRpm" step={50} />
          <SettingsField settings={settings} name="maxRpmHyst" step={1} />
        </Block>
        <Block title="Rotação na Lenta × CLT">
          <DragChart
            title="Rotação na lenta por temperatura" xUnit="°C" yUnit="RPM"
            xDomain={[Math.min(...temps), Math.max(Math.max(...temps), Math.min(...temps) + 1)]}
            yDomain={[Math.floor((Math.min(...rpms) * 0.7) / 100) * 100, Math.ceil((Math.max(...rpms) * 1.3) / 100) * 100 || 100]}
            shape={shape} refLine={refCurve} axis="y" step={10} disabled={!settings.editing}
            onCommit={(i, value) => settings.set(idleRpmKey(i), toRaw(FIELD[idleRpmKey(i)], value))}
          />
          <IdleTable settings={settings} />
        </Block>
      </div>
    </SettingsTab>
  )
}
