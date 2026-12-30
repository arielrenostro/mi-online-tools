# Design

## Context

Ver `proposal.md`. Hoje `EcuPage` empilha componentes que olham cada um para `link`, `bridge.state` e
`pairing`; as condições se sobrepõem. O protocolo (ADR 0001) e o cliente da ponte não mudam.

Referência do app Android (`ui/connection`): cartões (Bluetooth, dispositivos, demonstração), no
máximo dois visíveis; "Desconectar" só quando há conexão; o cartão de demonstração some quando um
aparelho real segura o link; ação de atualizar no cabeçalho da lista.

## Goals / Non-Goals

**Goals:** uma única decisão de "o que a tela mostra em cada estado", testável sem renderizar.

**Non-Goals:** mudar comandos enviados à ponte além do descrito; persistir o simulador entre
recargas; atalho que pule busca e PIN no simulador (descartado pelo usuário).

## Decisions

1. **Função pura `ecuView`** (em `live/`) recebe `link`, `bridge`, `pairing`, "resposta enviada" e
   "simulando" e devolve o passo (`off`, `bridge`, `replaced`, `incompatible`, `idle`, `scanning`,
   `connecting`, `pairing`, `reconnecting`, `connected`), a saída daquele passo e o que mais aparece.
   `EcuPage` só desenha. Alternativa descartada: ajustar as condições espalhadas, que é como se
   chegou aqui. Segue o padrão de `phaseView`.

2. **Telas por passo**

   | Passo | Cartão de estado | Abaixo |
   |---|---|---|
   | off | Desconectado · "Conectar" | guia, simulador |
   | bridge | Conectando à ponte (giro) · "Cancelar" | guia, simulador |
   | replaced | Outro aparelho assumiu · "Reconectar" | simulador |
   | incompatible | Versões incompatíveis | simulador |
   | idle | Nenhuma Master conectada (+ erro) | dispositivos, simulador |
   | scanning | Buscando dispositivos (giro) | dispositivos |
   | connecting | Conectando a X (giro) · "Cancelar" | — |
   | pairing | Pareando com X · "Cancelar" só sem pedido | cartão de pareamento |
   | reconnecting | Reconectando a X, prazo, erro | "Desconectar", "Esquecer" |
   | connected | Conectado · modelo, aparelho, "Recebido …" | Fase, "Desconectar", "Esquecer" |

   "Desconectar" e "Esquecer" ficam dentro do cartão de estado, como no Android: todo o controle da
   conexão num lugar só, com "Fase" abaixo. O cartão do simulador fica sempre no fim da tela.

   O cartão de estado substitui `ConnectionDetails` e `ConnectionProgress`. A `StatusChip` continua
   no Início; na tela ECU o título grande com a mesma forma e cor (`StatusMark`) a substitui. O aviso
   de tela que não fica ligada vai no fim, como nota.

3. **Hierarquia das ações.** "Desconectar" é botão secundário; "Esquecer", que apaga o pareamento,
   é botão de texto abaixo. Ambos mantêm a confirmação. "Cancelar" durante `connecting` envia
   `disconnect` sem confirmação: não há leitura a perder.

4. **Estado neutro.** `statusLabel` ganha o tom `idle` para a ponte em `idle`, mapeado para o estado
   `off` do indicador. O texto passa de "Master desconectada" a "Nenhuma Master conectada".

5. **Resposta de pareamento e recusa.** A store marca "respondido" ao enviar `pair_reply` e limpa a
   marca quando o estado muda ou chega outro pedido. Depois de uma recusa do usuário, o erro
   `pairing_rejected` seguinte é ignorado. Fica na store porque o cliente da ponte só relata o que
   a ponte diz.

6. **Lista de busca.** O cliente descarta `devices` e `searched` ao entrar em `connected`. Assim a
   falha mantém a lista (tentar de novo sem buscar) e desconectar volta à seção vazia.

7. **Simulador.** A marca é um componente único, na barra de título e, em tela cheia, numa linha
   acima do painel (por cima, ela cobria o RPM). Enquanto ligado, o cartão com "Sair do simulador"
   aparece com o app desligado, parado ou conectado. `stopSimulator` volta ao transporte real sem chamar `start`, e sem marcar `cancelled`:
   entrar de novo na ECU ou nos Painéis conecta como sempre.

8. **Componentes.** Só `components/ui` e tokens existentes; os cartões usam as mesmas classes de
   superfície e canto. `EnginePhaseRow` troca o botão próprio por `Button`.

## Risks / Trade-offs

- [O firmware pode recusar `disconnect` durante `connecting`] → o app já envia isso hoje; a recusa
  vira `invalid_state`, mostrado no cartão. Conferir na placa.
- [Pedido de pareamento reenviado a cada `get_state`] → "respondido" só é limpo se o pedido mudar
  (tipo, endereço ou código), como a `key` atual do formulário.
- [Sair do simulador sem reconectar surpreende quem usava a ponte] → "Conectar" fica em destaque.
- [`ws` falso usado na captura não é o firmware] → validar na placa continua pendente.
