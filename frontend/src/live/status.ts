import type { BridgeSnapshot } from './bridgeClient'
import type { ConnectionMode } from './webSerial'
import type { MasterStatus } from './master/session'

/** Uma troca de comandos (`busy`) não muda o que o estado mostra. */
type Master = Omit<MasterStatus, 'busy'>

/** `bridge` = chegou só até a ponte, sem Master. */
export type StatusTone = 'ok' | 'busy' | 'warn' | 'bridge'
export interface StatusLabel { text: string; tone: StatusTone }

const busy = (text: string): StatusLabel => ({ text, tone: 'busy' })
const warn = (text: string): StatusLabel => ({ text, tone: 'warn' })

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Bytes por segundo entre duas leituras do total; 0 quando o total recomeça numa reconexão. */
export function bytesPerSecond(previous: number, current: number, elapsedMs: number): number {
  return Math.max(0, Math.round((current - previous) * 1000 / elapsedMs))
}

/** Texto do estado da conexão; `null` quando ela não está ativa. */
export function statusLabel(bridge: Pick<BridgeSnapshot, 'link' | 'bridge'>, master: Master): StatusLabel | null {
  switch (bridge.link) {
    case 'off':          return null
    case 'connecting':   return busy('Conectando à ponte')
    case 'replaced':     return warn('Outro aparelho assumiu a ponte')
    case 'incompatible': return warn('Ponte incompatível')
  }
  if (!bridge.bridge) return busy('Conectando à ponte')
  switch (bridge.bridge.state) {
    case 'scanning':     return busy('Buscando dispositivos')
    case 'connecting':   return busy('Conectando à Master')
    case 'pairing':      return busy('Pareando')
    case 'reconnecting': return warn('Reconectando à Master')
    case 'connected':    break
    default:             return { text: 'Ponte ok · sem Master', tone: 'bridge' }
  }
  if (master.phase === 'stopping') return busy('Desconectando')
  if (master.noData) return warn('Sem dados')
  if (master.phase !== 'streaming') return busy('Identificando a ECU')
  return { text: master.ecu ? `Conectado · ${master.ecu}` : 'Conectado', tone: 'ok' }
}

export type ConnectionState = 'off' | 'bridge' | 'busy' | 'connected' | 'attention'

const STATE: Record<StatusTone, ConnectionState> = { ok: 'connected', busy: 'busy', warn: 'attention', bridge: 'bridge' }

/** Estado da conexão para o indicador da navegação; `off` = sem marca (nunca iniciada ou cancelada). */
export function connectionState(label: StatusLabel | null): ConnectionState {
  return label ? STATE[label.tone] : 'off'
}

/** Um dos dois elos em série: app → ponte e ponte → Master. A marca `off` é o anel vazio. */
export interface LinkRow { name: 'Ponte' | 'Master'; text: string; mark: ConnectionState }

const row = (name: LinkRow['name'], text: string, mark: ConnectionState): LinkRow => ({ name, text, mark })

function bridgeRow({ link, bridge }: Pick<BridgeSnapshot, 'link' | 'bridge'>): LinkRow {
  switch (link) {
    case 'off':          return row('Ponte', 'Desconectada', 'off')
    case 'replaced':     return row('Ponte', 'Outro aparelho assumiu', 'attention')
    case 'incompatible': return row('Ponte', 'Versão incompatível', 'attention')
  }
  return link === 'open' && bridge
    ? row('Ponte', 'Conectada', 'connected')
    : row('Ponte', 'Conectando…', 'busy')
}

function masterRow(snapshot: Pick<BridgeSnapshot, 'link' | 'bridge'>, master: Master): LinkRow {
  const { link, bridge } = snapshot
  if (link !== 'open' || !bridge) return row('Master', 'Aguardando a ponte', 'off')
  const who = bridge.device?.name || bridge.device?.address
  const to = (preposition: string) => (who ? ` ${preposition} ${who}` : '')
  switch (bridge.state) {
    case 'idle':         return row('Master', 'Nenhuma conectada', 'off')
    case 'scanning':     return row('Master', 'Buscando dispositivos', 'busy')
    case 'connecting':   return row('Master', `Conectando${to('a')}`, 'busy')
    case 'pairing':      return row('Master', `Pareando${to('com')}`, 'busy')
    case 'reconnecting': return row('Master', `Reconectando${to('a')}`, 'attention')
  }
  const label = statusLabel(snapshot, master)
  return row('Master', label?.text ?? '', connectionState(label))
}

/** As linhas do cartão de estado da tela ECU: no modo Serial não há ponte. */
export function linkRows(
  snapshot: Pick<BridgeSnapshot, 'link' | 'bridge'> & Partial<Pick<BridgeSnapshot, 'remembered'>>,
  master: Master,
  mode: ConnectionMode = 'bridge',
): LinkRow[] {
  if (mode === 'bridge') return [bridgeRow(snapshot), masterRow(snapshot, master)]
  if (snapshot.link === 'open') return [masterRow(snapshot, master)]
  return [snapshot.remembered
    ? row('Master', 'Pronta para conectar', 'bridge')
    : row('Master', 'Nenhuma conectada', 'off')]
}
