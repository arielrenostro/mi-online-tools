# Design

## Context

Ver proposal.md. `TitleBar` já desenha "Editar painéis" e "Tela cheia" só em `PAINEIS_PATH`.
`recordingView` devolve as ações do estado atual e `canStart`; a primeira ação é sempre
`start`, `pause` ou `resume`. A execução da ação (`run`) está dentro de `CurrentRecording`. O editor
de alarme sai com `navigate(-1)`, mas o "Voltar" da barra é um link fixo.

## Goals / Non-Goals

**Goals:** reaproveitar a lógica de gravação de Gravações; nenhuma regra nova no gravador.

**Non-Goals:** "Parar" em Painéis; controles em tela cheia; ligar/desligar ou silenciar alarmes em
massa; mostrar em Painéis o erro de salvamento (segue em Gravações).

## Decisions

- **Botão derivado de `recordingView(...).actions[0]`**, num componente `RecordingButton` em
  `features/recordings/`. `run` sai de `CurrentRecording` para um módulo comum, para os dois lugares
  usarem o mesmo caminho (inclusive o `simulating` no início). Alternativa descartada: regra própria
  na barra, que divergiria da tela Gravações.
- **Ícones** novos em `Icon`: `record` (anel com ponto), `pause`, `play` (retomar). O sino é o
  `alarm` que já existe. Os ícones continuam só de traço.
- **Ordem na barra:** gravação, alarmes, editar, tela cheia.
- **Origem da lista de alarmes em `location.state.from`.** O sino navega com
  `{ from: PAINEIS_PATH }`; `screenInfo` recebe o estado e escolhe o destino do "Voltar"; a lista e o
  link de voltar do editor repassam o estado. Alternativa descartada: `navigate(-1)` na barra, que
  falha em link direto ou após reload e muda o comportamento das outras telas.

## Risks / Trade-offs

- [Barra apertada em 360 px: voltar, título, marcas e quatro botões] → o título já trunca; conferir
  em 360 px com gravação e simulador ativos.
- [Quem inicia em Painéis precisa ir a Gravações para parar] → decisão de escopo; um "Parar" pode ser
  acrescentado depois.
- [Toque acidental pausa a gravação] → o botão vira "Retomar" no mesmo lugar, e o ponto vermelho some.
