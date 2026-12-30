# Tasks

## 1. Estados da conexão

- [x] 1.1 Criar `ecuView` (design 1 e 2) com testes cobrindo cada passo da tabela e a saída oferecida; verificar com `npm test`
- [x] 1.2 Tom `idle` em `statusLabel` e texto "Nenhuma Master conectada"; atualizar `status.test.ts` e verificar que o destino ECU fica sem marca com a ponte em `idle`
- [x] 1.3 Descartar a lista de busca ao conectar (design 6); teste no `bridgeClient.test.ts`: falha mantém a lista, conectar e desconectar a esvazia
- [x] 1.4 "Resposta enviada" e recusa sem erro (design 5); testes no `liveStore.test.ts`, inclusive pedido reenviado pelo `get_state`

## 2. Tela ECU

- [x] 2.1 Cartão de estado único no lugar de `ConnectionDetails` e `ConnectionProgress`, e `EcuPage` desenhando a partir de `ecuView`; verificar que cada passo mostra o título uma vez e nenhuma ação desativada
- [x] 2.2 Cartão "Dispositivos" (ação no cabeçalho, vazio, buscando, nada encontrado); verificar no simulador antes, durante e depois da busca
- [x] 2.3 Cartão de pareamento (nome do aparelho, rótulo, espera, um só "Cancelar", PIN do simulador); verificar PIN certo, errado e cancelado no simulador
- [x] 2.4 Guia só em `off` e `bridge`, "Desconectar"/"Esquecer" com a nova hierarquia e `EnginePhaseRow` sem botão com fase desconhecida; verificar com `npm run build`

## 3. Simulador

- [x] 3.1 Cartão do simulador no fim da tela, visível só nos passos do design 2; verificar que some em busca, conexão, pareamento e conectado
- [x] 3.2 Marca "Simulador" na barra de título e nos Painéis em tela cheia; verificar em Início, Painéis, Mapas e tela cheia
- [x] 3.3 "Sair do simulador" sem reconectar (design 7); teste no `liveStore.test.ts` de que nenhum WebSocket abre ao sair e que `enter()` depois abre

## 4. Specs e verificação final

- [x] 4.1 Aplicar os deltas em `openspec/specs/` (`live-connection`, `app-shell`, `live-phase`) junto com o código, como pede o `CLAUDE.md`; verificar com `openspec validate --specs`
- [x] 4.2 Percorrer no navegador, em 390×844 e deitado, todos os passos da tabela (simulador e uma ponte falsa para `reconnecting`, `replaced`, `incompatible` e os outros pareamentos) e conferir as capturas com os cenários; `npm test` e `npm run build` sem erros
