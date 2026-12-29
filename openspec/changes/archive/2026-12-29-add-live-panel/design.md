# Design

## Context

Ver `proposal.md`. Os valores já chegam à `telemetryStore` pelo `onFrame` da `liveStore` e são
limpos por `clearValues`. Os 11 sinais do painel vêm direto dos quadros: nenhum é derivado.

## Goals / Non-Goals

**Goals:** só apresentação e extremos em memória.

**Non-Goals:** persistir extremos entre recargas, zerar manualmente, extremos na lista de sinais,
painel configurável.

## Decisions

- **Extremos na `telemetryStore`**, atualizados no mesmo `setState` do `onFrame` e limpos em
  `clearValues`. Calcular no componente perderia os quadros recebidos fora da seção "Ao vivo".
- **Cálculo em função pura** (`live/master/extremes.ts`), sobre o quadro recebido, testável sem
  React. Sinal derivado não precisa de extremo nesta entrega.
- **Layout como lista fixa** (nome do sinal e posição) no componente do painel, com grade CSS e
  variante `landscape:`. A E4 pode transformar essa lista no painel padrão.
- **Formatação do registro:** o valor usa `def.format` sem o sufixo da unidade, que aparece no
  rótulo. Uma tabela própria de casas decimais divergiria da lista e do datalog.
- **Altura:** o painel ocupa a altura visível da área principal (abaixo da barra superior e da
  barra de status), e o texto escala com a célula. Para medir essa altura (`cqh`), a página
  "Ao vivo" passou a ter rolagem própria. Há uma altura mínima de 11rem.
- **Dado velho:** esmaecer quando a ponte não está `connected` ou a Master está com `noData`.

## Risks / Trade-offs

- [Paisagem em aparelho baixo, com cerca de 300 px úteis] → valor e extremos dimensionados pela
  altura da célula; conferir em 844×390 e 360×640.
- [Leitura espúria fica no mín/máx até desconectar] → aceito nesta entrega; o quadro inválido já
  é descartado inteiro.
