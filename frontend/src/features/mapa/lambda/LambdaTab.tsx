import { MapTableTab } from '@/features/mapa/MapTableTab'

const SCALE = 1000

function fmtLambda(v: number | boolean | null): string {
  if (v === null) return '—'
  return (v as number).toFixed(2)
}

/** O hover mostra 3 casas: com 2 (como na tabela) diferenças pequenas pareceriam iguais. */
const fmtLambdaTitle = (v: number) => v.toFixed(3)

export function LambdaTab() {
  return <MapTableTab table="lambda" scale={SCALE} valueLabel="Lambda" formatValue={fmtLambda} formatTitleValue={fmtLambdaTitle} />
}
