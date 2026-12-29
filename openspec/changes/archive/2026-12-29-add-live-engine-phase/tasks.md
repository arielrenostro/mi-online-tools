# Tasks

## 1. Protocolo e sequência

- [x] 1.1 Criar `live/master/phase.ts` com leitura do `#X02` (16 inteiros), extração da fase e troca só do índice 11; testar válido, 15 valores, não numérico, fase 2 e que os outros 15 valores não mudam
- [x] 1.2 Sequência em `phase.ts` (duas leituras, escrita, espera do eco, releitura, prazos de 2 s); testar com timers falsos cada cenário de "Only the phase is written", "Result is confirmed by reading back" e "Failures write nothing further", e que `#D04` nunca é enviado
- [x] 1.3 Ligar à `session.ts`: repassar `#X02`, pedir a fase ao iniciar a transmissão, abandonar em queda, falta de dados, `halt` e `end`; testar em `master.test.ts`

## 2. Simulador e estado

- [x] 2.1 Simulador responde `#X02`, guarda a escrita e a ecoa; testar pedido, escrita, eco e releitura em `simulator.test.ts`
- [x] 2.2 Expor fase, andamento e mensagem na `telemetryStore` e as ações de inverter e reler na `liveStore`; testar em `liveStore.test.ts` a troca completa com o simulador e a limpeza ao desconectar

## 3. Tela

- [x] 3.1 Componente da fase em `features/live/` com valor, "Inverter", "Ler de novo", andamento e mensagem; testar os textos de cada estado
- [x] 3.2 Posicionar em `LivePage` abaixo dos botões, com a confirmação mostrando nova fase e RPM; verificar no navegador com o simulador, em 360×640 e 844×390
- [x] 3.3 Reordenar a `LivePage` (painel, sinais, "Fase", "Conexão"), botões no fim e "Buscar" abaixo da lista; verificar no navegador conectado e desconectado

## 4. Fechamento

- [x] 4.1 Atualizar `specs/live-roadmap.md` (entrega nova e premissa de só leitura), o índice de specs do `CLAUDE.md` e `frontend/CLAUDE.md`; verificar com `openspec validate add-live-engine-phase --strict`
- [x] 4.2 `npm test`, `tsc` e `npm run build` sem erros
- [x] 4.3 Teste no carro pelo usuário: fase lida confere com o software do fabricante; após inverter, só o 12º valor do `#X02` mudou; anotar o tempo do eco da escrita; desligar a ECU restaura a fase anterior
