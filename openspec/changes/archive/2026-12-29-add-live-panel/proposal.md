# Proposal

## Why

A seção "Ao vivo" mostra os sinais apenas em uma lista pequena, difícil de ler de relance dentro
do veículo. Esta é a entrega E3 do `specs/live-roadmap.md`: algo utilizável antes do painel de
instrumentos completo (E4).

## What Changes

- Painel fixo no topo da seção "Ao vivo", com 11 sinais em posições fixas: RPM, MAP, Boost,
  Lambda 1, Lambda Target, Lambda Corr, Ign. Adv., CLT, IAT, Batt Volt. e Pressão Óleo.
- Cada célula mostra nome, unidade, valor grande e o mínimo e máximo medidos na sessão.
- O painel inteiro cabe na tela, em retrato e em paisagem.
- Valores esmaecidos quando não há dados novos.
- "Desconectar" e "Esquecer" passam para baixo do painel; a lista completa continua em seguida.
- Fora do escopo: gauges e barras (E4), configuração do painel (E6), faixas e alarmes (E7).

## Capabilities

### New Capabilities
- `live-panel`: painel fixo de leitura rápida dos sinais ao vivo, com extremos da sessão.

### Modified Capabilities

Nenhuma. A lista de sinais, o protocolo e a conexão mantêm os requisitos atuais.

## Impact

- `frontend/src/pages/LivePage.tsx` e `frontend/src/features/live/`.
- `frontend/src/store/telemetryStore.ts` e `liveStore.ts`: guardar os extremos.
- `specs/live-roadmap.md`, `frontend/CLAUDE.md`.
- Sem dependências novas e sem mudança em dados persistidos.
