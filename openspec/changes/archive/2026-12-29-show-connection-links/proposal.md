# Proposal

## Why

Há duas conexões em série (app → ponte e ponte → Master), mas o app as mostra como um estado só. Com a
ponte conectada e sem Master, a navegação fica igual a desconectado e os Painéis dizem "ECU
desconectada": o usuário não sabe se chegou à ponte.

## What Changes

- O cartão de estado da tela ECU troca o título único por duas linhas fixas, "Ponte" e "Master", cada
  uma com marca e texto.
- Os textos fora da tela ECU passam a dizer até onde a conexão chegou: "Sem ponte" (era
  "Desconectado") e "Ponte ok · sem Master" (era "Nenhuma Master conectada"). Os Painéis perdem o
  prefixo "ECU desconectada ·".
- Navegação e chip do Início ganham uma marca para "só na ponte".

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `live-connection`: o cartão de estado mostra as duas conexões separadamente.
- `app-shell`: o indicador de conexão ganha o estado "só na ponte" e o texto nomeia a camada.

## Impact

- `frontend/src`: `live/status.ts`, `live/ecuView.ts`, `hooks/useConnectionStatus.ts`,
  `features/live/StateCard.tsx`, `components/ui/StatusChip.tsx`, `pages/PaineisPage.tsx` e os testes de
  `status` e `ecuView`.
- Sem mudança no protocolo, no firmware, em dados salvos ou em dependências.
- Fora do escopo: reconexão, ajuda de certificado, botões e fluxo de busca e pareamento.
