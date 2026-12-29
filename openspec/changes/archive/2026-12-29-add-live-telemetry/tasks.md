# Tasks

## 1. Sinais Load e Knock

- [x] 1.1 Adicionar `Load` e `Knock` (opcionais) ao registro, à ordem de exibição e subir `PARSER_VERSION`; verificar com testes do registro, do parser e da migração
- [x] 1.2 Atualizar `specs/master/datalog.md`; verificar que as duas colunas saíram da lista de não usadas

## 2. Protocolo da Master

- [x] 2.1 Divisão do fluxo em linhas e decodificação de quadro (17 campos, validação estrita); testar linha partida, várias linhas, campo inválido e `#D03`
- [x] 2.2 Acumular valores e calcular derivados; testar que o `demoLog.csv` dá os mesmos valores que o parser do datalog
- [x] 2.3 Máquina de estados (handshake, repetição, silêncio de 3 s, parada com `#D00`); testar com relógio falso
- [x] 2.4 Teste de ponta a ponta com o simulador: busca, pareamento, valores chegando, desconexão com `#D00`

## 3. Interface

- [x] 3.1 Store de telemetria, limpa só em desconectar, esquecer e troca de simulador; testar os casos de manter e limpar
- [x] 3.2 Lista "Sinais" na seção "Ao vivo" (uma coluna em retrato, duas em tela larga); verificar no navegador em 360 px e em paisagem
- [x] 3.3 Barra de status no `RootLayout`; verificar os estados e a ausência quando a conexão está desligada
- [x] 3.4 Não cobrir a seção quando já há valores e oferecer "Cancelar"/"Desconectar" na página; verificar com o simulador
- [x] 3.5 Card "Como conectar" só sem conexão com a ponte; verificar no navegador
- [x] 3.6 Nome do aparelho e dados recebidos na barra, sem o card "Conectado"; verificar em 360 px
- [x] 3.7 Confirmação antes de desconectar ou esquecer; verificar no navegador

## 4. Fechamento

- [x] 4.1 Atualizar `specs/live-roadmap.md`, `specs/architecture/overview.md`, `frontend/CLAUDE.md` e o índice do `CLAUDE.md`; verificar com `openspec validate add-live-telemetry` (o único aviso esperado é o texto longo, já existente, do requisito de ordem dos sinais)
- [x] 4.2 `npm test`, `tsc` e `npm run build` sem erros
- [x] 4.3 Teste no carro pelo usuário: valores conferidos com o app Android e reconexão
