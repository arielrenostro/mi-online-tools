# Proposal

## Why

Testar qualquer coisa que dependa da ECU no simulador exige repetir busca, escolha do aparelho e PIN, e
tudo de novo a cada reload, porque o app esquece que o simulador estava em uso.

## What Changes

- O cartão do simulador mantém só o botão "Usar o simulador". Ao tocar, um segundo passo pergunta entre
  "Fluxo completo" (como hoje) e "Pular para conectado" (já com a Master simulada conectada e pareada).
- O app passa a lembrar que o simulador está habilitado. Ao reabrir, liga o simulador sozinho, já
  conectado, em qualquer tela.
- "Sair do simulador" apaga essa preferência: o próximo início volta ao normal, sem conexão automática.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `live-connection`: duas formas de iniciar o simulador; o simulador habilitado sobrevive ao reload e
  conecta sozinho, como exceção à regra de só abrir a conexão na tela ECU ou nos Painéis.

## Impact

- `frontend/src/live/simulator/simulatorTransport.ts`, `frontend/src/store/liveStore.ts`,
  `frontend/src/features/live/SimulatorCard.tsx`, `frontend/src/persistence/sessionRestorer.ts`.
- Nova chave `miot:simulator` no localStorage.
- Com a gravação automática ligada, reabrir o app com o simulador habilitado começa uma gravação
  `_simulador`.
- A conexão com a ponte real não muda.
