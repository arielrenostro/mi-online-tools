import { useEffect, useState } from 'react'
import { DashboardGrid } from '@/features/live/dashboard/DashboardGrid'
import { now } from '@/live/dashboard/clock'
import { alertFrame, createDemoFeeds, demoFrame, DEMO_STEP_MS } from '@/live/dashboard/demo'
import { SHOWCASE_SECTIONS } from '@/live/dashboard/showcase'

/** Todos os widgets em vários tamanhos, com dados de demonstração: não toca na telemetria real. */
export default function ShowcasePage() {
  const [feeds] = useState(() => createDemoFeeds(now()))

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return
      const t = now()
      feeds.live.push(demoFrame(t), t)
      feeds.alert.push(alertFrame(t), t)
    }, DEMO_STEP_MS)
    return () => clearInterval(timer)
  }, [feeds])

  return (
    // A célula tem o tamanho das dos Painéis: 1/6 da altura em pé, 1/3 deitado.
    <div className="h-full overflow-auto [container-type:size]">
      <div className="mx-auto flex max-w-md flex-col gap-6 p-2 [--cells:6] sm:max-w-2xl landscape:max-w-5xl landscape:[--cells:3]">
        {SHOWCASE_SECTIONS.map(section => (
          <section key={section.title} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-ink">{section.title}</h2>
            {section.docs.map(({ label, feed, doc }) => (
              <div key={doc.id}>
                <h3 className="mb-1 text-xs text-ink-secondary">{label}</h3>
                <div style={{ height: `calc(${doc.rows} * 100cqh / var(--cells))` }}>
                  <DashboardGrid doc={doc} feed={feeds[feed]} active />
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
