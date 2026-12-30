# Proposal

## Why

O uso é gravar bastante com o celular no carro e analisar depois no PC. Hoje o app mostra os
quadros da Master e os descarta: não grava, e também não exporta nenhum log. É a entrega E5 do
`specs/live-roadmap.md`.

## What Changes

- Gravação do datalog a partir da conexão ao vivo: iniciar, pausar, retomar e parar, com opção de
  gravar automaticamente ao conectar.
- CSV igual ao do app Android: mesmo cabeçalho, tokens crus e mesmo padrão de nome.
- Lista "Gravações" na aba Logs, com exportar, excluir e abrir para análise.
- Mudança mínima no módulo Datalog, que ainda será reestruturado.

## Capabilities

### New Capabilities
- `live-recording`: controles de gravação, continuidade, formato do arquivo e armazenamento.
- `datalog-recordings`: lista de gravações na aba Logs (abrir, exportar, excluir).

### Modified Capabilities
- `datalog-import`: a aba Logs passa a mostrar também as gravações.
- `app-settings`: opção "Gravar Datalog automaticamente".
- `live-dashboard`: controle de gravação na tela Painéis.
- `live-connection`: seção de gravação na tela ECU.
- `session-persistence`: gravações sobrevivem a recarregar e fechar o app.

## Impact

- `frontend/src/live/` (gravador), `frontend/src/persistence/` (IndexedDB v5), `frontend/src/store/`,
  telas ECU, Painéis, Ajustes e aba Logs.
- `specs/live-roadmap.md`, `specs/master/datalog.md`, `CLAUDE.md`, `frontend/CLAUDE.md`.
- Sem mudança no firmware da ponte e sem novas dependências.
