import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { blockers, MAX_COLUMNS, MAX_ROWS, resizeGrid } from '@/live/dashboard/edit'
import type { DashboardDoc } from '@/live/dashboard/model'
import { Sheet, Stepper } from './Sheet'

interface Props {
  doc: DashboardDoc
  onChange(doc: DashboardDoc): void
  /** Ids dos widgets que impedem a redução pedida. */
  onBlocked(ids: string[]): void
  onClose(): void
}

export function GridSizeSheet({ doc, onChange, onBlocked, onClose }: Props) {
  const [blocked, setBlocked] = useState(false)

  function resize(columns: number, rows: number) {
    const next = resizeGrid(doc, columns, rows)
    setBlocked(!next)
    onBlocked(next ? [] : blockers(doc, columns, rows))
    if (next) onChange(next)
  }

  return (
    <Sheet title="Grade">
      <Stepper label="Colunas" value={doc.columns} canDecrease={doc.columns > 1} canIncrease={doc.columns < MAX_COLUMNS}
               onStep={d => resize(doc.columns + d, doc.rows)} />
      <Stepper label="Linhas" value={doc.rows} canDecrease={doc.rows > 1} canIncrease={doc.rows < MAX_ROWS}
               onStep={d => resize(doc.columns, doc.rows + d)} />
      {blocked && <p role="alert" className="text-sm text-warning">Mova, encolha ou remova os widgets destacados antes.</p>}
      <div className="flex justify-end">
        <Button onClick={onClose}>Fechar</Button>
      </div>
    </Sheet>
  )
}
