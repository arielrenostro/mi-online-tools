# Design

## Context

Ver `proposal.md`. Tabelas 16×16 têm 256 valores: a referência não cabe ao lado de cada um.

## Goals / Non-Goals

**Goals:** mesmos botões, no mesmo lugar, em todas as abas.

**Non-Goals:** aba Geral (não edita); menu recolhido de ações no celular; mudar seleção ou atalhos.

## Decisions

- **Híbrido**, escolhido pelo usuário. Alternativas: referência sempre acima em todas as abas
  (duplica gráficos e campos, empurra a edição no celular); uma tabela só alternando edição e
  referência (perde a comparação simultânea).
- **Um componente de barra** usado pelas duas famílias de tela.
- **Gráfico abaixo da tabela decidido pela largura do componente**, na mesma função que calcula a
  largura das células, para os mapas de correção continuarem alinhados.

## Risks / Trade-offs

- [No celular a barra fixa ocupa mais de uma linha] → botões menores; um menu fica para depois.
