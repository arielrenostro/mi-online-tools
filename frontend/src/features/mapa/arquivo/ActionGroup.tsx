/** Uma categoria de ações do painel da aba Geral. */
import type { ReactNode } from 'react'

export function ActionGroup({ title, hint, note, children }: {
  title: string; hint: ReactNode; note?: string | null; children: ReactNode
}) {
  return (
    <section aria-label={title} className="border-t border-gray-800 py-4 first:border-t-0">
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <h3 className="text-[13px] font-semibold text-gray-400">{title}</h3>
        <p className="text-right text-xs text-gray-500">{hint}</p>
      </div>
      {/* Em duas colunas enquanto o painel está abaixo da tabela; um botão sozinho ocupa a linha. */}
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-1 [&>button:only-of-type]:col-span-full">{children}</div>
      {note && <p className="mt-2 text-xs text-warning">{note}</p>}
    </section>
  )
}
