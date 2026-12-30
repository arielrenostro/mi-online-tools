import type { RecorderState } from './recorder'

export type RecordingAction = 'start' | 'pause' | 'resume' | 'stop'

const two = (n: number) => String(n).padStart(2, '0')

/** `mm:ss`, com os minutos sem limite, como no app Android. */
export function formatDuration(ms: number): string {
  const total = Math.floor(ms / 1000)
  return `${two(Math.floor(total / 60))}:${two(total % 60)}`
}

/** `[começo, fim]`, com o fim a partir da data: na lista, só o começo é cortado. */
export function splitFileName(name: string): [string, string] {
  const at = name.search(/\d{8}_\d{6}/)
  return at < 0 ? [name, ''] : [name.slice(0, at), name.slice(at)]
}

export const formatSize = (bytes: number) => `${(bytes / 1_000_000).toFixed(2).replace('.', ',')} MB`

/** O que o bloco "Gravação atual" mostra em cada estado. */
export function recordingView({ state, ready, auto, error }: {
  state: RecorderState
  /** A Master está transmitindo. */
  ready: boolean
  auto: boolean
  error: 'save' | 'stuck' | null
}): { actions: RecordingAction[]; canStart: boolean; message: string | null } {
  const stuck = error === 'stuck' ? 'A gravação não está sendo salva: feche outras abas ou janelas do app.' : null
  if (state === 'recording') return { actions: ['pause', 'stop'], canStart: ready, message: stuck }
  if (state === 'paused') return { actions: ['resume', 'stop'], canStart: ready, message: stuck }
  const waiting = auto
    ? 'Gravação automática ativada — vai iniciar assim que conectar a uma ECU'
    : 'Conecte-se a uma ECU para iniciar uma gravação'
  return {
    actions: ['start'],
    canStart: ready,
    message: error === 'save'
      ? 'Não foi possível salvar a gravação: verifique o espaço do aparelho.'
      : ready ? null : waiting,
  }
}
