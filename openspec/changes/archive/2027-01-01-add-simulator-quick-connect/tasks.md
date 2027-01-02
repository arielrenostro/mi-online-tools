## 1. Pular para conectado

- [x] 1.1 Em `simulatorTransport.ts`, aceitar `{ connected: true }` (estado inicial conectado, Master pareada), com testes em `simulator.test.ts`: conecta sem busca nem PIN; após `disconnect`, reconecta sem PIN; após `forget`, pede PIN
- [x] 1.2 Em `liveStore.ts`, `startSimulator({ connected })`, com teste de que o handshake chega à transmissão sem outra ação
- [x] 1.3 Em `SimulatorCard.tsx`, no modo `offer`, abrir o segundo passo ao tocar em "Usar o simulador", com "Fluxo completo", "Pular para conectado" e "Cancelar"

## 2. Persistência

- [x] 2.1 Em `liveStore.ts`, gravar `miot:simulator` ao iniciar e remover ao sair; criar `restoreSimulator()` (no-op sem preferência válida; apaga a preferência se o `import()` falhar)
- [x] 2.2 Fazer `enter()` ignorar a ponte real com o simulador habilitado e `startSimulator` descartar um pedido superado por `stopSimulator`
- [x] 2.3 Chamar `restoreSimulator()` em `sessionRestorer.ts`, depois de alarmes e painéis
- [x] 2.4 Testes em `liveStore.test.ts`: restaura conectado após "Fluxo completo" e após "Pular para conectado"; não restaura após sair; valor inválido; `enter()` durante a restauração não cria WebSocket; sair durante o carregamento; limpar o armazenamento entre os testes

## 3. Verificação e specs

- [x] 3.1 Atualizar `openspec/specs/live-connection/spec.md` conforme o delta desta mudança
- [x] 3.2 Rodar testes e build do frontend
- [x] 3.3 No navegador: as três opções do segundo passo, sair da tela e voltar, reload em Início e na ECU, sair do simulador e recarregar
