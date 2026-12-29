import { PHASE_NAMES, type EnginePhase, type EnginePhaseState } from './master/phase'

const BUSY = { reading: 'Lendo a fase…', changing: 'Enviando para a ECU…' }

/** O que a linha da fase mostra e oferece; `ready` = a Master está transmitindo. */
export function phaseView({ value, activity, message }: EnginePhaseState, ready: boolean) {
  const free = ready && activity === 'idle'
  const target: EnginePhase | null = free && value !== null ? (value === 0 ? 1 : 0) : null
  return {
    label:   value === null ? '—' : PHASE_NAMES[value],
    target,
    canRead: free && value === null,
    status:  activity === 'idle' ? message : BUSY[activity],
  }
}
