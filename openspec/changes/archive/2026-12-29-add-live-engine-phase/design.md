# Design

## Context

Ver `proposal.md`. Referência: `mi-dashboard`, specs `phase-write` e `ecu-protocol`, change
`ecu-phase-option`. A fase é o índice 11 (base 0) dos 16 valores de `#X02`: 0 Negativa, 1 Positiva.
Lá isso foi conferido no carro por cabo serial, não pela ponte. Hoje `session.ts` descarta toda
linha que não é `#D50`, `#D01` ou `#D02`.

## Goals / Non-Goals

**Goals:** ler e inverter a fase, com o mínimo de risco de gravar um bloco errado.

**Non-Goals:** editar outro valor do `#X02`, gravar na flash (`#D04`), outras escritas na ECU,
inversão automática, registrar a troca no datalog.

## Decisions

- **Máquina de estados própria em `live/master/phase.ts`**, sem React, com `send` injetado e os
  próprios timers. A sessão repassa as linhas que começam com `#X02` e a avisa de início, queda,
  parada e encerramento. Colocar tudo em `session.ts` misturaria dois ciclos de vida.
- **Estado exposto na `telemetryStore`** (fase, andamento, mensagem), limpo sempre que a sessão sai
  de `streaming` ou fica sem dados, ao contrário dos sinais, que são mantidos.
- **Duas leituras antes de gravar**, a segunda pedida depois da resposta da primeira. O protocolo
  não tem checksum, e um número corrompido passaria pela validação. O `mi-dashboard` lê uma vez.
- **Esperar o eco antes de reler.** A ECU devolve o bloco `#X02` depois de recebê-lo. O eco é
  descartado e só então a releitura é pedida: ele mostra que a escrita chegou, não que foi aplicada.
  Sem eco em 2 s a troca é abandonada, porque um eco atrasado passaria por resposta da releitura.
  Alternativa descartada: pausa fixa sem esperar o eco.
- **Confirmação (`ConfirmDialog`) no lugar da espera de 1 s** do `mi-dashboard`: um toque sem
  querer no celular não pode alterar o motor.
- **Ordem da tela: painel, sinais, "Fase", "Conexão"**, pedida pelo usuário, com os botões de
  cada seção embaixo dela. A barra de status é não interativa pela spec e fica no topo. A tela
  "conectando", que é uma sobreposição, mantém os próprios botões.
- **Motor em funcionamento não bloqueia.** O uso é logo depois da partida; a confirmação mostra o
  RPM e a decisão é do usuário.

## Risks / Trade-offs

- [Trocar a fase com o motor girando pode falhar ou apagar o motor] → confirmação com o RPM.
- [A Master pode não responder ao `#X02` pela ponte durante a transmissão] → nada é gravado; testar
  no carro antes de dar a change por concluída.
- [Queda depois da escrita e antes da releitura] → resultado desconhecido; a fase é relida na
  reconexão.
- [Eco que demore mais de 2 s] → resultado desconhecido; o usuário usa "Ler de novo". Conferir o
  tempo do eco no teste do carro.
- [Sentido do valor 2, visto em alguns mapas] → desconhecido; fica `—`, sem inversão.
