# Design

## Context

Tabelas VE, Ignição e Lambda já têm referências, edição, CSV, leitura e gravação. Os novos ajustes são
valores soltos em linhas compartilhadas (`#X05` tem a calibração de MAP/boost; `#X02` tem pulso base,
dwell e fase). `live/master/phase.ts` já lê e grava `#X02`: duas leituras iguais, grava, espera o eco
e relê.

## Goals / Non-Goals

**Goals:** nenhuma posição não mapeada muda na ECU nem no CSV; tabelas seguem como estão.

**Non-Goals:** motor genérico para outras linhas `#X`; testar na ECU real.

## Decisions

- **Uma descrição única dos campos** (linha, posição, escala, unidade, limite), usada por leitura do
  CSV, exportação, gravação e telas. Alternativa: código por tela; duplicaria posições, que é onde o
  erro custa caro.
- **Grupos, não `TableId`.** `SettingsGroupId = 'acceleration' | 'rpm'`, guardado ao lado das tabelas.
  Estender `TableId` levaria valores soltos para o heatmap e para as regras de eixos.
- **Referências e edição guardam campos, não linhas.** As linhas são montadas na hora, sobre a base do
  arquivo (exportar) ou sobre o que acabou de ser lido (gravar). Guardar linhas inteiras na edição
  levaria parâmetros antigos de volta à ECU.
- **Gravação no padrão da fase**, num único trabalho da fila: lê todas as linhas duas vezes, valida
  tudo, só então grava linha a linha, com eco e releitura. Alternativa: uma leitura só; não há
  checksum, e um byte corrompido seria regravado.
- **Gráficos** em SVG próprio, com alças arrastáveis. Alternativa: ECharts, já usado no app; arrastar
  pontos nele exige converter coordenadas e redesenhar elementos gráficos à mão.

## Risks / Trade-offs

- [Nunca testado na ECU real, fora `#X02` na fase] → simulador com eco e estado; conferir na primeira
  ECU disponível, sem `#D04`, relendo tudo.
- [Queda entre duas linhas deixa só uma gravada] → toast diz quais linhas foram confirmadas; a RAM não
  é salva sozinha.
- [Limites de RPM e tempo desconhecidos] → só os óbvios; a releitura mostra o que a ECU guardou.
- [Posição 16 de `#X05` sem significado conhecido] → preservada como lida.

## Migration Plan

Mapas salvos não têm os grupos: a referência de arquivo é derivada das linhas base na restauração.
Voltar à versão anterior ignora os campos novos.
