# Proposal

## Why

As abas VE, Ignição e Lambda espalham os botões entre dois blocos, e as abas Ac. Rápida e Rotação
seguem outro desenho. Sem um padrão escrito, cada tela nova inventa o seu.

## What Changes

- Padrão híbrido para toda aba de Mapa que edita valores: uma barra única e fixa no topo, o conteúdo
  editável e depois os extras.
- Curvas e campos soltos mostram a referência sobreposta; tabelas 16×16, numa seção recolhível
  "Comparar com a referência" acima da edição.
- Em tela estreita o gráfico da tabela 16×16 vai para baixo dela.
- Desfazer e refazer saem da barra da tabela para a barra da aba.
- O padrão entra no `CLAUDE.md`.

## Capabilities

### New Capabilities
- `mapa-layout`: anatomia comum das abas de Mapa.

### Modified Capabilities
- `map-reference`: origem e escolha da referência saem da seção recolhível para a barra.
- `mapa-ve`: em tela estreita o gráfico fica abaixo da tabela.

## Impact

`frontend/src/features/mapa/`, `components/MapWithChart`, `components/HeatmapTable.tsx`,
`utils/mapTableWidth.ts`, `CLAUDE.md`. Depende das abas de `add-acceleration-rpm-settings`.
