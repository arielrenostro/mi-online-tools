/** Como uma grade 16×16 chama os seus eixos; a de pressão alvo tem marchas nas linhas. */
export interface AxisNames {
  /** Nome do eixo das linhas no gráfico, com a unidade. */
  rowName:   string
  /** Nome curto, na troca de eixos e no balão. */
  rowShort:  string
  /** No canto da tabela, se `rowShort` for largo: a conta da largura das células supõe um canto curto. */
  rowCorner?: string
  /** Unidade depois do valor de uma linha. */
  rowUnit:   string
  /** Texto de uma linha quando o número dela não é o que se mostra. */
  rowTitle?: (value: number) => string
  colName:   string
}

export const MAP_AXES: AxisNames = { rowName: 'MAP (kPa)', rowShort: 'MAP', rowUnit: ' kPa', colName: 'RPM' }
