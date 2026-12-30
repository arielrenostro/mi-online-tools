import { useEffect, useRef } from 'react'
import type { TelemetryFeed } from '@/live/dashboard/feed'
import { useDashboardStore } from '@/store/dashboardStore'
import { useSignalRangesStore } from '@/store/signalRangesStore'

/**
 * Chama `draw` quando há algo novo para mostrar, sem passar pelo React: cada widget escreve direto no
 * próprio nó. Fora da tela (`active` falso) ou com o app em segundo plano, nada é desenhado.
 */
export function useFeed(feed: TelemetryFeed, active: boolean, draw: () => void): void {
  const latest = useRef(draw)
  latest.current = draw

  useEffect(() => {
    if (!active) return
    const run = () => { if (!document.hidden) latest.current() }
    const offs = [feed.subscribe(run), useSignalRangesStore.subscribe(run), useDashboardStore.subscribe(run)]
    document.addEventListener('visibilitychange', run)
    run()
    return () => {
      offs.forEach(off => off())
      document.removeEventListener('visibilitychange', run)
    }
  }, [feed, active])
}
