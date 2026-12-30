## Why

Os Painéis têm três grades fixas por orientação. Cada motor e cada motorista olham sinais
diferentes, e hoje não há como mudar nada. Esta é a entrega E6 do `specs/live-roadmap.md`, com o
comportamento do `mi-dashboard-android`.

## What Changes

- Tela de lista de painéis por orientação: criar, renomear, reordenar, apagar e abrir o editor.
- Editor de um painel: adicionar, mover, redimensionar, configurar e remover widgets; colunas e
  linhas da grade; salvar ou descartar.
- Os painéis padrão passam a ser painéis comuns, editáveis e apagáveis.
- Painéis gravados no aparelho.

## Capabilities

### New Capabilities

- `live-dashboard-editing`: lista de painéis e editor.

### Modified Capabilities

- `live-dashboard`: os painéis padrão passam a ser editáveis; orientação sem painéis.
- `app-shell`: entrada "Editar painéis" e as duas telas internas.
- `session-persistence`: os painéis do usuário.

## Impact

- `frontend/src/live/dashboard/`, `frontend/src/features/live/dashboard/`, `frontend/src/pages/`,
  `frontend/src/store/dashboardStore.ts`, `frontend/src/utils/navigation.ts`,
  `frontend/src/components/shell/TitleBar.tsx`. Nenhuma dependência nova.
