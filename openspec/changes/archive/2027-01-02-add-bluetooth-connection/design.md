# Design

## Context

Ver proposal.md. O `liveStore` fala com um `BridgeClient` (estado + fluxo de bytes), e
`live/master/session.ts` só precisa de bytes entrando e saindo. O app Android (`mi-dashboard-android`)
já conversa com a Master por SPP (`00001101-0000-1000-8000-00805F9B34FB`), 115200 baud, linhas ASCII.

**Testado em 2027-01-02** (Chrome 159 no Windows, Web Serial sobre par com0com e
`tools/ecu-simulator`, sem Bluetooth): a página abriu a porta a 115200, enviou `#D50`, leu a resposta
e então enviou `#D01`; o simulador também recebeu `#X01` e `#I01`. O seletor lista os dispositivos
Bluetooth pareados no PC. Falta testar com a Master real por Bluetooth (tarefa 1.1).

## Goals / Non-Goals

**Goals:** falar com a Master sem a ponte, reaproveitando a sessão e as telas.

**Non-Goals:** mudar o firmware ou o protocolo da ponte; Bluetooth LE; buscar ou parear dentro do app;
guardar mais de uma Master; simulador próprio do modo Serial.

## Decisions

**1. Um segundo cliente com a interface do `BridgeClient`.** `createSerialClient(serial)` publica o
mesmo `BridgeSnapshot` e o mesmo `onData`. Estados: `link: 'off'` parado; `link: 'open'` com
`bridge.state` em `connecting`, `connected` ou `reconnecting`. `scan`, `connect` e `replyPairing` não
fazem nada; há um `choose()` a mais. A Web Serial não informa nome nem número da porta, então a
tela não diz qual está autorizada: parado, ela mostra "Pronta para
conectar", com "Conectar" e "Escolher outro dispositivo".
Alternativa descartada: um `Transport` que imita os eventos JSON da ponte (como o simulador). Traria
ping, versão de protocolo e `get_state` sem sentido numa porta local, e o seletor precisa ser aberto
direto do toque.

**2. Seletor e permissão.** `requestPort` com o filtro do SPP, só a partir de um toque. A conexão
automática usa `getPorts()`, ignorando portas sem `bluetoothServiceClassId`. O checkbox "Incluir todas
as portas COM" (`miot:all-ports`, desligado) tira o filtro e a restrição: serve para COM criada pelo
sistema ou virtual (com0com). Fica uma permissão só:
escolher outra Master chama `forget()` nas demais. Fechar o seletor sem escolher não é erro.

**3. Queda e silêncio.** Erro de leitura, fim do fluxo ou falha ao abrir: fecha e tenta de novo a cada
2 s, até o usuário cancelar (como o WebSocket). Porta aberta sem nenhum byte por 8 s é fechada e
reaberta: o handshake repete `#D50` a cada ~7 s, então uma ECU viva sempre responde dentro disso.
A primeira falha de uma tentativa gera um toast; as repetições não.

**4. Desconectar.** `#D00` sai pelo `leaveMaster` de hoje; o cliente espera a escrita terminar antes
de fechar a porta. Desconectar ou cancelar marca `cancelled`, então entrar numa tela não reconecta.

**5. Modo.** `miot:connection` no `localStorage` (`bridge` ou `serial`). Sem `navigator.serial`, ou
com valor inválido, vale `bridge`. Trocar o modo cancela o cliente atual; ir para Serial marca `cancelled`
(só a abertura do app conecta sozinha) e ir para a ponte o zera e chama `enter()`. A escolha aparece só sem aparelho em jogo (os mesmos passos do cartão do simulador) e some
com o simulador ligado, que continua imitando a ponte; sair dele volta ao modo salvo, desconectado.

**6. Nome do aparelho.** A Web Serial não informa o nome: a tela mostra só o modelo vindo do `#D50`.

**7. Mensagens.** Falhas do modo Serial são toasts. A ajuda de pareamento é um cartão de instruções,
como a ajuda de conexão que já existe.

## Risks / Trade-offs

- [O celular não lista a Master, ou o Chrome derruba o fluxo] → a primeira tarefa testa no aparelho
  antes de qualquer código.
- [Tela apagada ou app em segundo plano interrompe a leitura] → tela mantida ligada, como hoje.
- [Outra aba ou o app Android ocupa a porta] → a abertura falha, o toast avisa e o app segue tentando.
- [Dispositivo errado escolhido] → fica "Sem dados" ou falha ao abrir; "Esquecer" e "Escolher outra
  Master" resolvem.

## Open Questions

- No Android, o Chrome pede a permissão "Dispositivos por perto"? Só muda o texto da ajuda; o teste da
  primeira tarefa responde.
