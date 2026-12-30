import type { TelemetryScreen } from '@/types/ui'
import type { IconName } from '@/components/ui/Icon'

export type Destination = 'inicio' | 'telemetria' | 'mapas' | 'ecu' | 'ajustes'

export const DESTINATIONS: readonly { id: Destination; label: string; icon: IconName; root: string }[] = [
  { id: 'inicio',     label: 'Início',     icon: 'home',      root: '/' },
  { id: 'telemetria', label: 'Telemetria', icon: 'telemetry', root: '/telemetria' },
  { id: 'mapas',      label: 'Mapas',      icon: 'maps',      root: '/mapa' },
  { id: 'ecu',        label: 'ECU',        icon: 'ecu',       root: '/ecu' },
  { id: 'ajustes',    label: 'Ajustes',    icon: 'settings',  root: '/settings' },
]

export const PAINEIS_PATH = '/telemetria/paineis'
export const RECORDINGS_PATH = '/telemetria/gravacoes'
export const SHOWCASE_PATH = '/settings/showcase'
export const MANAGE_PATH = '/telemetria/paineis/gerenciar'
export const ALARMS_PATH = '/telemetria/alarmes'
export const NEW_ALARM = 'novo'
export const alarmPath = (id: string) => `${ALARMS_PATH}/editar/${id}`
const EDIT_ROOT = '/telemetria/paineis/editar'
export const editPath = (id: string) => `${EDIT_ROOT}/${id}`

const TELEMETRY_PATHS: Record<TelemetryScreen, string> = { hub: '/telemetria', paineis: PAINEIS_PATH, gravacoes: RECORDINGS_PATH, datalog: '/datalog', alarmes: ALARMS_PATH }
export const TELEMETRY_SCREENS = Object.keys(TELEMETRY_PATHS) as TelemetryScreen[]

const under = (pathname: string, root: string) => pathname === root || pathname.startsWith(`${root}/`)

export function destinationFor(pathname: string): Destination {
  if (under(pathname, '/datalog')) return 'telemetria'
  return DESTINATIONS.find(d => d.root !== '/' && under(pathname, d.root))?.id ?? 'inicio'
}

export function telemetryScreenFor(pathname: string): TelemetryScreen | null {
  if (under(pathname, '/datalog')) return 'datalog'
  // A lista e o editor são telas dos Painéis: voltar a Telemetria reabre os Painéis.
  if (under(pathname, PAINEIS_PATH)) return 'paineis'
  if (pathname === RECORDINGS_PATH) return 'gravacoes'
  if (under(pathname, ALARMS_PATH)) return 'alarmes'
  return pathname === '/telemetria' ? 'hub' : null
}

/** Para onde o item da navegação leva: a última tela do destino; tocar no atual volta à primeira. */
export function navTarget(id: Destination, pathname: string, lastTelemetry: TelemetryScreen): string {
  if (id === 'telemetria' && destinationFor(pathname) !== 'telemetria') return TELEMETRY_PATHS[lastTelemetry]
  return DESTINATIONS.find(d => d.id === id)!.root
}

export interface ScreenInfo { title: string; back?: string }

/** `state` é o da entrada do histórico: diz de onde a lista de alarmes foi aberta. */
export function screenInfo(pathname: string, state?: unknown): ScreenInfo {
  if (pathname === MANAGE_PATH) return { title: 'Editar painéis', back: PAINEIS_PATH }
  // Sem título: o editor escreve o nome do painel na barra.
  if (under(pathname, EDIT_ROOT)) return { title: '', back: MANAGE_PATH }
  const telemetry = telemetryScreenFor(pathname)
  if (telemetry === 'datalog') return { title: 'Datalog', back: '/telemetria' }
  if (telemetry === 'gravacoes') return { title: 'Gravações', back: '/telemetria' }
  if (telemetry === 'paineis') return { title: 'Painéis', back: '/telemetria' }
  if (telemetry === 'alarmes') {
    if (pathname !== ALARMS_PATH) return { title: 'Alarme', back: ALARMS_PATH }
    const fromPaineis = (state as { from?: unknown } | null | undefined)?.from === PAINEIS_PATH
    return { title: 'Alarmes', back: fromPaineis ? PAINEIS_PATH : '/telemetria' }
  }
  if (pathname === SHOWCASE_PATH) return { title: 'Showcase', back: '/settings' }
  const titles: Record<Destination, string> = {
    inicio: 'Início', telemetria: 'Telemetria', mapas: 'Mapas', ecu: 'ECU', ajustes: 'Configurações',
  }
  return { title: titles[destinationFor(pathname)] }
}
