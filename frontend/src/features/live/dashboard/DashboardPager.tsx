import { useLayoutEffect, useRef, useState } from 'react'
import type { TelemetryFeed } from '@/live/dashboard/feed'
import type { DashboardDoc } from '@/live/dashboard/model'
import { DashboardGrid } from './DashboardGrid'

interface Props {
  docs: DashboardDoc[]
  feed: TelemetryFeed
  /** Só vale ao montar; para trocar de conjunto de painéis, remonte com outra `key`. */
  initialIndex: number
  onIndex(index: number): void
  dotsVisible: boolean
}

/** Painéis lado a lado: deslizar vai ao vizinho, sem dar a volta. Só o que está à vista desenha. */
export function DashboardPager({ docs, feed, initialIndex, onIndex, dotsVisible }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const width = useRef(0)
  const [position, setPosition] = useState(initialIndex)
  const index = Math.round(position)
  const current = useRef(index)

  useLayoutEffect(() => {
    const el = scroller.current!
    // A largura muda quando a navegação se recolhe ou volta: o painel aberto continua no lugar.
    const align = () => {
      width.current = el.clientWidth
      el.scrollLeft = current.current * el.clientWidth
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  function onScroll() {
    const el = scroller.current!
    // Rolagem provocada pela própria mudança de largura, antes do realinhamento.
    if (!el.clientWidth || el.clientWidth !== width.current) return
    const next = el.scrollLeft / el.clientWidth
    const nearest = Math.round(next)
    setPosition(Math.abs(next - nearest) < 0.01 ? nearest : next)
    if (nearest !== current.current) {
      current.current = nearest
      onIndex(nearest)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={scroller} onScroll={onScroll}
           className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]">
        {docs.map((doc, i) => (
          <div key={doc.id} aria-label={doc.name} className="h-full w-full flex-shrink-0 snap-start snap-always">
            <DashboardGrid doc={doc} feed={feed} active={Math.abs(position - i) < 1} />
          </div>
        ))}
      </div>
      {dotsVisible && (
        <div className="flex flex-shrink-0 justify-center">
          {docs.map((doc, i) => (
            <button key={doc.id} type="button" aria-label={doc.name} aria-current={i === index ? 'true' : undefined}
                    onClick={() => scroller.current!.scrollTo({ left: i * width.current, behavior: 'smooth' })}
                    className="flex h-6 w-8 items-center justify-center">
              <span className={`h-2 w-2 rounded-full ${i === index ? 'bg-accent' : 'bg-nodata'}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
