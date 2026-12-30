/** Fase do motor: posição 11 do bloco de 16 valores `#X02` da Master. */

export const PHASE_TIMEOUT_MS = 2000
const BLOCK_LENGTH = 16
const PHASE_INDEX = 11

export type EnginePhase = 0 | 1
export const PHASE_NAMES: Record<EnginePhase, string> = { 0: 'Negativa', 1: 'Positiva' }

export interface EnginePhaseState {
  /** `null` quando desconhecida ou quando o valor não é 0 nem 1. */
  value: EnginePhase | null
  activity: 'idle' | 'reading' | 'changing'
  message: string | null
}

export const UNKNOWN_PHASE: EnginePhaseState = { value: null, activity: 'idle', message: null }

const APPLIED = 'Fase aplicada (não gravada na memória)'
const NO_ANSWER = 'Sem resposta da ECU'
const INVALID = 'Resposta #X02 inválida'
const UNKNOWN_RESULT = 'Resultado desconhecido: a ECU não confirmou'
const DIFFERENT_READS = 'Leituras diferentes; nada foi gravado'

export function parseX02(line: string): number[] | null {
  const [prefix, ...fields] = line.trim().split(';')
  if (prefix !== '#X02' || fields.length !== BLOCK_LENGTH) return null
  if (!fields.every(field => /^-?\d+$/.test(field))) return null
  return fields.map(Number)
}

export function withPhase(block: number[], phase: EnginePhase): number[] {
  return block.map((value, i) => (i === PHASE_INDEX ? phase : value))
}

function phaseOf(block: number[]): EnginePhase | null {
  const value = block[PHASE_INDEX]
  return value === 0 || value === 1 ? value : null
}

type Step =
  | { name: 'idle' }
  | { name: 'refresh' }
  | { name: 'first';  target: EnginePhase }
  | { name: 'second'; target: EnginePhase; block: number[] }
  | { name: 'echo';   target: EnginePhase }
  | { name: 'verify'; target: EnginePhase }

interface PhaseHandlers {
  send(command: string): void
  onState(state: EnginePhaseState): void
}

/**
 * Lê e inverte a fase. A troca lê o bloco duas vezes (não há checksum), grava só com a fase trocada,
 * espera o eco da ECU e relê para confirmar. Nunca grava na flash (`#D04`).
 */
export function createPhaseController(handlers: PhaseHandlers) {
  let state = UNKNOWN_PHASE
  let step: Step = { name: 'idle' }
  let timer: ReturnType<typeof setTimeout> | undefined

  function set(patch: Partial<EnginePhaseState>) {
    state = { ...state, ...patch }
    handlers.onState(state)
  }

  function finish(patch: Partial<EnginePhaseState>) {
    clearTimeout(timer)
    step = { name: 'idle' }
    set({ ...patch, activity: 'idle' })
  }

  function ask(next: Step, command = '#X02') {
    step = next
    clearTimeout(timer)
    timer = setTimeout(() => fail(NO_ANSWER), PHASE_TIMEOUT_MS)
    handlers.send(command)
  }

  function fail(message: string) {
    // Depois de gravar não se sabe em que fase a ECU ficou.
    if (step.name === 'echo' || step.name === 'verify') {
      finish({ value: null, message: message === NO_ANSWER ? UNKNOWN_RESULT : message })
    } else if (step.name === 'refresh') {
      finish({ value: null, message })
    } else {
      finish({ message })
    }
  }

  return {
    /** Há uma leitura ou troca em curso. */
    busy: () => step.name !== 'idle',
    read() {
      if (step.name !== 'idle') return
      set({ activity: 'reading', message: null })
      ask({ name: 'refresh' })
    },
    invert(target: EnginePhase) {
      if (step.name !== 'idle' || state.value === null) return
      set({ activity: 'changing', message: null })
      ask({ name: 'first', target })
    },
    onLine(line: string) {
      // Sem pedido em aberto, um `#X02` é resposta atrasada: não vale.
      if (step.name === 'idle') return
      const block = parseX02(line)
      if (!block) return fail(INVALID)

      switch (step.name) {
        case 'refresh':
          return finish({ value: phaseOf(block), message: null })
        case 'first':
          return ask({ name: 'second', target: step.target, block })
        case 'second': {
          const { target } = step
          if (block.join(';') !== step.block.join(';')) return finish({ message: DIFFERENT_READS })
          const current = phaseOf(block)
          if (current === null) return finish({ value: null })
          if (current === target) return finish({ value: target, message: APPLIED })
          return ask({ name: 'echo', target }, `#X02;${withPhase(block, target).join(';')}`)
        }
        case 'echo':
          // O eco só mostra que a escrita chegou; a confirmação é a releitura.
          return ask({ name: 'verify', target: step.target })
        case 'verify': {
          const value = phaseOf(block)
          const message = value === step.target ? APPLIED
            : `A ECU manteve a fase ${value === null ? '—' : PHASE_NAMES[value]}`
          return finish({ value, message })
        }
      }
    },
    /** Queda, falta de dados ou saída: abandona o que estiver em curso e esquece a fase. */
    reset() {
      clearTimeout(timer)
      step = { name: 'idle' }
      state = UNKNOWN_PHASE
      handlers.onState(state)
    },
  }
}
