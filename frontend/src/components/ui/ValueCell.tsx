interface Props {
  label: string
  value: string
  min?: string
  max?: string
  /** Valor parado: recebe o tratamento de "sem dados" (quem usa avisa também em texto). */
  stale: boolean
  className?: string
}

/** Uma leitura grande, que se ajusta ao tamanho da própria célula. */
export function ValueCell({ label, value, min, max, stale, className = '' }: Props) {
  return (
    <div className={`flex min-h-0 flex-col overflow-hidden rounded-control border border-surface-line bg-surface-elevated px-1.5 py-0.5 [container-type:size] ${className}`}>
      <div className="truncate text-center text-[clamp(10px,min(18cqh,8.5cqw),14px)] leading-tight text-ink-secondary">{label}</div>
      <div className={`flex min-h-0 flex-1 items-center justify-center text-[min(48cqh,22cqw)] font-semibold leading-none tabular-nums ${stale ? 'text-nodata' : 'text-ink'}`}>
        {value}
      </div>
      <div className={`flex h-[1.2em] justify-between gap-1 whitespace-nowrap text-[clamp(10px,min(19cqh,9cqw),15px)] leading-tight tabular-nums ${stale ? 'text-nodata' : 'text-ink-secondary'}`}>
        {min !== undefined && max !== undefined && (
          <>
            <span>mín {min}</span>
            <span>máx {max}</span>
          </>
        )}
      </div>
    </div>
  )
}
