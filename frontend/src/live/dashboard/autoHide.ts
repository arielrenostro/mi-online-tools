export const AUTO_HIDE_MS = 4000

/** Esconde a interface depois de um tempo sem toque. */
export function createAutoHide(onChange: (hidden: boolean) => void, ms = AUTO_HIDE_MS) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let hidden = false
  const set = (value: boolean) => { hidden = value; onChange(value) }
  function reveal() {
    clearTimeout(timer)
    set(false)
    timer = setTimeout(() => set(true), ms)
  }
  return {
    reveal,
    /** Começo de um toque: só adia o recolhimento. Trazer a interface aqui a poria sob o dedo. */
    keep() {
      if (!hidden) reveal()
    },
    stop() {
      clearTimeout(timer)
      set(false)
    },
  }
}
