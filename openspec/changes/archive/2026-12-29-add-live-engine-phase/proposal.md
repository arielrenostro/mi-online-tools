# Proposal

## Why

O carro acerta a fase do motor em apenas cerca de metade das partidas, e hoje o app não permite
trocá-la de dentro do veículo. O `mi-dashboard` já faz isso por cabo serial; a seção "Ao vivo"
precisa oferecer o mesmo pela ponte.

## What Changes

- A seção "Ao vivo" mostra a fase atual da Master (Negativa ou Positiva) e permite invertê-la, com
  confirmação.
- A troca lê o bloco `#X02`, altera somente a fase, grava o bloco de volta e lê de novo para
  confirmar. Nada é gravado na memória da ECU (`#D04` não é enviado).
- Antes de gravar, o bloco é lido duas vezes e as leituras precisam ser idênticas.
- O simulador passa a responder ao `#X02`.
- A tela passa a ter a ordem painel, sinais, fase e conexão, com os botões no fim.
- Primeira escrita na ECU feita pelo app: o `specs/live-roadmap.md` deixa de afirmar que a v1 só lê.

## Capabilities

### New Capabilities
- `live-phase`: leitura e inversão da fase do motor pela seção "Ao vivo".

### Modified Capabilities
- `live-panel`: a lista de sinais vem logo depois do painel; os botões saem de entre os dois.
- `live-connection`: seção "Conexão" no fim da tela, com os botões por último.

## Impact

- `frontend/src/live/master/` (novo `phase.ts`, `session.ts`), `frontend/src/store/`,
  `frontend/src/pages/LivePage.tsx`, `frontend/src/features/live/`,
  `frontend/src/live/simulator/simulatorTransport.ts`.
- `specs/live-roadmap.md`, `CLAUDE.md`, `frontend/CLAUDE.md`.
- Sem mudança no firmware da ponte, em dependências ou em dados persistidos.
- Depende da change `add-live-panel`, que altera a mesma tela: implementar depois dela.
