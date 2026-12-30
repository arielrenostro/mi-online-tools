/** Escritas no DOM só quando algo muda: repetir o mesmo valor custaria bateria à toa. */
export function setText(el: Element | null, text: string): void {
  if (el && el.textContent !== text) el.textContent = text
}

export function setAttr(el: Element | null, name: string, value: string): void {
  if (el && el.getAttribute(name) !== value) el.setAttribute(name, value)
}

/** Texto grande que encolhe para caber na largura da célula. */
export function setFitted(el: HTMLElement | null, text: string, maxCqh: number): void {
  if (!el || el.textContent === text) return
  el.textContent = text
  el.style.fontSize = `min(${maxCqh}cqh, ${Math.floor(130 / Math.max(text.length, 4))}cqw)`
}

export const CARD = 'group flex h-full w-full min-h-0 flex-col overflow-hidden rounded-control border border-surface-line bg-surface-elevated px-1.5 py-0.5 [container-type:size]'
export const VALUE = 'font-semibold leading-none tabular-nums text-ink group-data-[state=alarm]:text-danger group-data-[state=nodata]:text-nodata'
export const LABEL = 'truncate text-center text-[clamp(10px,min(13cqh,8cqw),15px)] leading-tight text-ink-label'
