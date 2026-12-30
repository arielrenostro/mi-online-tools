/** O passo aberto no editor. Fica no histórico (`location.state.step`), para o "voltar" do aparelho o fechar. */
export type EditorStep =
  | { kind: 'actions' | 'size' | 'options'; id: string }
  | { kind: 'type'; col: number; row: number }
  | { kind: 'newSize' | 'signal' | 'newOptions' | 'grid' }
