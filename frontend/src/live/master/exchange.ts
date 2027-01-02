/** Comandos para a Master em fila, com a transmissão parada (como no app Android). */

/** Tempo para a ECU parar de transmitir depois do `#D00`. */
export const SETTLE_MS = 150
export const ANSWER_TIMEOUT_MS = 3000

/** Envia `command` e devolve a linha de resposta com o mesmo prefixo, ou `null` sem resposta. */
export type Ask = (command: string) => Promise<string | null>

export class LinkLostError extends Error {
  constructor() { super('A conexão com a ECU caiu.') }
}

interface Handlers {
  send(command: string): void
  /** Descarta o que sobrou do fluxo antes do primeiro comando. */
  discard(): void
  onBusy(busy: boolean): void
}

interface Entry {
  run(): Promise<void>
  fail(error: Error): void
}

export function createExchange(handlers: Handlers) {
  let queue: Entry[] = []
  let current: Entry | null = null
  /** Muda a cada `abort`: uma fila antiga não envia mais nada. */
  let generation = 0
  let busy = false
  let waiting: { prefix: string; resolve(line: string | null): void; timer: ReturnType<typeof setTimeout> } | null = null

  function answer(line: string | null) {
    if (!waiting) return
    const { resolve, timer } = waiting
    clearTimeout(timer)
    waiting = null
    resolve(line)
  }

  async function drain() {
    const mine = generation
    busy = true
    handlers.onBusy(true)
    handlers.send('#D00')
    await new Promise(resolve => setTimeout(resolve, SETTLE_MS))
    if (mine !== generation) return
    handlers.discard()
    while (queue.length > 0) {
      current = queue.shift()!
      await current.run()
      if (mine !== generation) return
      current = null
    }
    busy = false
    handlers.send('#D01')
    handlers.onBusy(false)
  }

  return {
    /** Entra na fila; a transmissão só volta quando a fila esvaziar. */
    run<T>(job: (ask: Ask) => Promise<T>): Promise<T> {
      return new Promise<T>((resolve, reject) => {
        const mine = generation
        const ask: Ask = command => {
          if (mine !== generation) return Promise.reject(new LinkLostError())
          return new Promise(done => {
            const timer = setTimeout(() => answer(null), ANSWER_TIMEOUT_MS)
            waiting = { prefix: command.split(';')[0], resolve: done, timer }
            handlers.send(command)
          })
        }
        queue.push({ run: () => job(ask).then(resolve, reject), fail: reject })
        if (!busy) void drain()
      })
    },
    /** `true` quando a linha era a resposta esperada. */
    onLine(line: string): boolean {
      // `#D04` não tem valores: o eco é o próprio comando.
      if (!waiting || (line.trim() !== waiting.prefix && !line.startsWith(`${waiting.prefix};`))) return false
      answer(line)
      return true
    },
    /** Queda ou saída: falha tudo o que está pendente, sem retomar a transmissão nem avisar. */
    abort() {
      generation++
      const pending = current ? [current, ...queue] : queue
      queue = []
      current = null
      pending.forEach(entry => entry.fail(new LinkLostError()))
      answer(null)
      busy = false
    },
  }
}
