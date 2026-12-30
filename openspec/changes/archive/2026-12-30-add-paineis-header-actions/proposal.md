# Proposal

## Why

Para gravar ou pausar um log enquanto acompanha os painéis, hoje é preciso sair de Painéis, abrir
Gravações e voltar. O app Android também dá acesso aos alarmes direto do topo de Painéis (um sino);
o web não.

## What Changes

- A barra de título de Painéis ganha um botão de gravação: inicia, pausa e retoma, conforme o estado.
- A barra de título de Painéis ganha um sino que abre Alarmes, como no Android.
- O "Voltar" da lista de Alarmes retorna a Painéis quando ela foi aberta pelo sino.
- Gravações deixa de ser o único lugar com controles de gravação. "Parar" continua só lá.

Premissas (ajustar antes de implementar, se necessário):

- "O mesmo do alarme" é o sino do topo de Painéis no Android: um atalho para a tela Alarmes, não um
  liga/desliga de todos os alarmes.
- Os botões ficam na barra de título, junto de "Editar painéis" e "Tela cheia". Somem com ela (tela
  cheia ou navegação recolhida); um toque traz a barra de volta, salvo em tela cheia.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `app-shell`: ações de gravação e alarmes na barra de título de Painéis; retorno da lista de Alarmes.
- `datalog-recordings`: controles de gravação passam a existir também em Painéis.

## Impact

`frontend/src`: `components/shell/TitleBar.tsx`, `components/ui/Icon.tsx`,
`features/recordings/`, `pages/AlarmsPage.tsx`, `utils/navigation.ts`. Sem dependências novas e sem
mudança no formato ou no armazenamento das gravações.
