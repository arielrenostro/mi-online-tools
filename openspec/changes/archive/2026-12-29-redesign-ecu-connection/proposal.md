# Proposal

## Why

A tela ECU foi montada às pressas para testar a ponte: cada pedaço (status, progresso, busca,
pareamento, botões) decide sozinho quando aparece, e o resultado se contradiz. Percorrendo todos os
estados (simulador, mais uma ponte falsa para os que ele não alcança):

- **Pareando:** selo "Pareando", cartão de PIN com "Cancelar" e, abaixo, "Desconectar" e "Esquecer".
  Antes do pedido chegar, "Pareando…" solto. Depois de enviar o PIN, nada muda até a ponte responder.
- **Conectando:** selo "Conectando à Master", outro indicador "Conectando a X…", e "Desconectar" e
  "Esquecer" de um aparelho que ainda nem conectou.
- **Busca:** "Buscar" solto e desativado durante a busca, resultados sem título nem agrupamento, e a
  lista antiga reaparece depois de desconectar.
- **Parado:** "Master desconectada" com alerta laranja no primeiro uso, como se fosse erro.
- **Sem ponte compatível ou assumida por outro aparelho:** o guia de certificado aparece, sem relação.
- **Fase sem leitura:** botão "Inverter" desativado, sem dizer por quê.
- **Simulador:** um link sublinhado no fim da tela, depois do guia; ligado, é só uma linha cinza e
  nada o indica nos Painéis; sair dele já dispara a conexão com a ponte real.

## What Changes

- Um **passo por vez**: um cartão de estado no topo (único lugar que diz o que está acontecendo, com
  o indicador de progresso e os botões de conexão daquele passo) e, abaixo, só o conteúdo daquele passo.
- Ações que não cabem no estado **somem** em vez de ficarem desativadas. "Desconectar" e "Esquecer"
  só com a Master conectada ou ao reconectar (única forma de apagar o pareamento de uma Master fora de alcance); em busca, conexão e pareamento há
  apenas uma saída.
- Busca num cartão "Dispositivos", com a ação no cabeçalho, textos para vazio e nada encontrado, e
  lista descartada ao conectar.
- Pareamento num único cartão, com nome do aparelho, rótulo no campo, espera após o envio e um só
  "Cancelar", que não vira mensagem de erro.
- "Nenhuma Master conectada" é estado neutro, sem marca de alerta na navegação.
- Guia de conexão só quando falta alcançar a ponte.
- Simulador (mantendo o fluxo completo de busca e PIN): cartão próprio no fim da tela, como o de
  demonstração do app Android; marca "Simulador" em todas as telas, inclusive em tela cheia; dica do
  PIN no próprio pareamento; sair deixa desconectado.
- Fase desconhecida não mostra botão de inverter.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `live-connection`: conteúdo da tela ECU por estado, progresso e cancelamento, busca, pareamento,
  ações de sair, guia de conexão e simulador.
- `app-shell`: a ponte sem Master não marca o destino ECU como pedindo atenção.
- `live-phase`: sem ação de inverter enquanto a fase é desconhecida.

## Impact

- `frontend/src`: `pages/EcuPage.tsx`, `features/live/`, `live/status.ts`, `live/bridgeClient.ts`,
  `store/liveStore.ts`, `components/shell/` e `pages/PaineisPage.tsx` (marca do simulador).
- Sem mudança no protocolo da ponte, no firmware, em dados salvos ou em dependências.
- Fora do escopo: tela de Início e Painéis (além do texto do estado e da marca), diálogo de
  confirmação, e o conteúdo do guia de certificado.
