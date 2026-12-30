# Design

## Contexto

Há duas conexões em série, app → ponte e ponte → Master, mas `statusLabel` (`live/status.ts`) as junta
num único texto e numa única marca. Com a ponte conectada e sem Master, o indicador fica `off`: na
navegação é igual a desconectado, e nos Painéis o aviso diz "ECU desconectada". O usuário não consegue
saber se chegou à ponte. O lado ponte → Master já está razoavelmente coberto.

## Objetivo

Em qualquer tela, distinguir de relance: sem ponte, só na ponte, ou até a Master.

**Fora do escopo:** protocolo, cliente da ponte, reconexão, ajuda de certificado, botões da tela ECU
(mesmos rótulos, posições e confirmações) e o fluxo de busca e pareamento.

## Abordagens

- **A) Dois elos (escolhida):** o cartão de estado mostra Ponte e Master em linhas separadas, os textos
  das outras telas citam a camada e a navegação ganha uma marca para "só na ponte".
- **B) Só textos:** mais barato, mas a navegação continuaria sem distinguir "só na ponte".
- **C) Dois indicadores em todas as telas:** mais explícito, mas apertado no ícone da ECU no celular.

## Decisões

### Cartão de estado (tela ECU)

O título único dá lugar a duas linhas fixas, "Ponte" e "Master", cada uma com marca e texto:

```
✓ Ponte    Conectada
○ Master   Nenhuma conectada
```

Detalhes da Master (nome, bytes, nova tentativa), explicações, erro e botões continuam no mesmo cartão.

| Situação | Ponte | Master |
|---|---|---|
| Parado | Desconectada | Aguardando a ponte |
| Abrindo o WebSocket | Conectando… | Aguardando a ponte |
| Outro aparelho / versão | Outro aparelho assumiu · Versão incompatível | Aguardando a ponte |
| Ponte sem Master | Conectada | Nenhuma conectada |
| Buscando, conectando, pareando, reconectando | Conectada | Buscando dispositivos · Conectando a X · Pareando com X · Reconectando a X |
| Master no link | Conectada | Identificando a ECU · Conectado · ECU · Sem dados · Desconectando |

### Outras telas

Um só texto, que diz até onde a conexão chegou:

- sem ponte: "Sem ponte" (hoje "Desconectado")
- ponte sem Master: "Ponte ok · sem Master" (hoje "Nenhuma Master conectada")
- demais estados: os textos atuais
- Painéis: sai o prefixo "ECU desconectada ·"; o link "Conectar na ECU" fica

### Marcas (navegação, chip do Início e linhas do cartão)

A forma muda junto com a cor, como hoje.

| Situação | Marca |
|---|---|
| Sem ponte | nenhuma na navegação e no chip; anel cinza vazio nas linhas do cartão |
| **Só na ponte** (novo) | anel na cor de destaque com um ponto no centro |
| Em andamento | spinner |
| Master conectada | check verde |
| Precisa de atenção | alerta âmbar |

Na linha "Ponte" do cartão, a ponte conectada usa o check verde. O anel com ponto é o resumo
"só na ponte" da navegação e do chip.

### Simulador

Mesmas linhas e textos; a marca "Simulador" existente já o identifica.

## Specs afetadas

`live-connection` (cartão de estado, "title appears once"), `app-shell` (indicador de conexão) e, se os
textos forem citados lá, `home` e `live-dashboard`.

## Fica a cargo da implementação

Onde montar o estado das duas linhas (junto de `ecuView`/`status.ts`, testável sem renderizar) e o
desenho exato do anel.
