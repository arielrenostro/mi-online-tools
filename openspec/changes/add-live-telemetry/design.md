# Design

## Context

O E1 entrega `bridgeClient.onData` (fluxo de bytes, sem fronteira de quadro) e `send`. O registro
`SIGNAL_DEFS` converte cada coluna pelo nome, e o cabeçalho CSV da ECU corresponde posição a posição
aos campos dos quadros. Referências do protocolo: `mi-dashboard-android/openspec/reference/`.

## Goals / Non-Goals

**Goals:** um só lugar de conversão para datalog e ao vivo; lógica da Master testável sem React e
sem hardware.

**Non-Goals:** histórico de amostras, pareamento de quadros, gravação, fila de comandos com resposta.

## Decisions

**1. Layout dos quadros como duas listas de colunas.** `#D01` e `#D02` têm cada um sua lista de 17
nomes de coluna, iguais aos do CSV. A decodificação percorre `SIGNAL_DEFS` e usa o `convert` de cada
coluna presente naquele quadro. Alternativa descartada: perfil com índices, como no Android — só há
um layout hoje.

**2. Validação mais estrita que a do CSV.** Quadro válido tem 17 campos e todo campo mapeado casa com
número (`parseInt` aceitaria "12abc"). Campos não mapeados (ex.: `Outputs 1`) não são validados. A
importação de CSV não muda.

**3. Derivados sobre o estado acumulado.** Depois de cada quadro, `compute` e `applyRuntimeSignals`
rodam sobre a mescla dos últimos valores; resultado não numérico fica de fora. Entradas de quadros
diferentes distam no máximo um ciclo (~100 ms).

**4. Sessão da Master fora do React.** `live/master/` tem a divisão em linhas, a decodificação e uma
máquina de estados (`idle`, `identifying`, `streaming`, `stalled`, `stopping`) ligada ao
`bridgeClient`. Ela reage à entrada e à saída do estado `connected`; o `state` repetido do ping não
reinicia nada. Linhas de quadro são aceitas também durante o handshake, porque a ECU pode já estar
transmitindo após uma reconexão.

**5. Parada.** `#D00`, espera de 150 ms (valor do Android para a ECU esvaziar a saída) e só então
`disconnect`/`forget`. Em `stopping` nada reenvia `#D50`/`#D01`.

**6. Store própria para a telemetria.** Separada da de conexão, para que 20 atualizações por segundo
não redesenhem a tela de conexão. São cerca de 35 linhas de texto, sem limitação de taxa.

**7. Barra no `RootLayout`.** Visível quando a conexão não está `off`. Faixa no topo nas duas
orientações (o Android usa faixa lateral em paisagem, o que aqui disputaria largura com o Datalog).

**8. `Load` e `Knock` como colunas opcionais.** `PARSER_VERSION` vai a 7 (a 6 é da correção do `Timestamp`), e a migração existente
relê os logs salvos. Faixas de gráfico: as do perfil `me744.json` do Android.

## Risks / Trade-offs

- [Valor antigo lido como atual] → a barra mostra "sem dados" em 3 s; pedido do usuário.
- [`#D00` não chega antes de o Bluetooth fechar] → sem efeito prático: o enlace cai do mesmo jeito.
- [Linha corrompida com 17 campos numéricos passa] → o protocolo não tem checksum; aceito.
