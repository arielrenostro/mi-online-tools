## Why

O painel fixo (E3) foi um passo intermediário: onze números em posições fixas. Para ler o motor no
carro faltam gauge, barra, gráfico e indicador, com o mesmo comportamento do painel do
`mi-dashboard-android`. Esta é a entrega E4 do `specs/live-roadmap.md`.

## What Changes

- Os Painéis passam a ser grades de widgets (valor, gauge, barra, gráfico e indicador), com o mesmo
  modelo de documento do Android.
- Três painéis padrão por orientação, escolhidos deslizando o dedo. Criar e editar é a E6.
- **BREAKING** Sem dados, os widgets mostram "--" e zeram mínimo e máximo, como no Android. Hoje o
  painel mantém os últimos valores esmaecidos.
- Navegação e barra de título se recolhem sozinhas nos Painéis.
- Nova configuração em Ajustes: janela de tempo dos gráficos.
- Nova tela de showcase com todos os widgets em tamanhos diversos, aberta por Ajustes.

## Capabilities

### New Capabilities

- `live-dashboard`: grade de widgets, painéis padrão, paginação, sem dados, zonas de limite, showcase.

### Modified Capabilities

- `live-panel`: substituída por `live-dashboard`.
- `app-shell`: recolhimento automático nos Painéis.
- `app-settings`: janela de tempo dos gráficos; a "Faixa dos sinais" passa a valer também nos widgets.
- `session-persistence`: painel ativo por orientação e janela de tempo.

## Impact

- `frontend/src/live/`, `frontend/src/features/live/`, `frontend/src/pages/PaineisPage.tsx`,
  `frontend/src/store/`. Nenhuma dependência nova.
