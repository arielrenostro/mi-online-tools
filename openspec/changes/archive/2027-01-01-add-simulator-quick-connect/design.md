# Design

## Context

`liveStore.startSimulator()` importa o simulador sob demanda (o log de demonstração é pesado), troca o
transporte e chama `client.start()`. A `simulatorTransport` começa sempre em `idle`, sem pareamento.
Nada disso é salvo. `EcuPage` e Painéis chamam `enter()`, que abre a ponte real se `link === 'off'`.

## Goals / Non-Goals

**Goals:** pular direto para a Master simulada conectada; restaurar o simulador ao reabrir.

**Non-Goals:** reconectar sozinho à ponte ou à Master reais; persistir o estado interno do simulador
(mapa gravado, fase invertida, vínculo), que continua voltando ao padrão a cada carga.

## Decisions

1. **"Pular para conectado" é um estado inicial da transport**, não um roteiro de comandos:
   `simulatorTransport(cycles, { connected: true })` começa com `state = 'connected'`,
   `device = SIM_MASTER` e `paired = true`. O primeiro `state` já chega conectado e o `followMaster`
   inicia o handshake como hoje. Alternativa descartada: o store enviar `connect` e o PIN sozinho, que
   traz atrasos e uma corrida com a interface.
2. **`startSimulator(options?: { connected?: boolean })`**, com o padrão no fluxo completo, para não
   mudar os chamadores e testes atuais.
3. **Preferência em `miot:simulator`** (`{ enabled: true }`, via `lsSet`/`lsGet`/`lsClear`): gravada em
   `startSimulator` e removida em `stopSimulator`. Só o booleano; o modo não é salvo, porque reabrir
   sempre conecta direto.
4. **Restauração em `sessionRestorer`**, depois de hidratar alarmes e painéis, para os primeiros quadros
   já serem avaliados com a configuração do usuário. A ação (`restoreSimulator`) fica no `liveStore`.
5. **Sem janela para a ponte real.** `enter()` também consulta a preferência salva e não abre nada se o
   simulador está habilitado; isso cobre o intervalo antes da restauração e o do `import()`. A leitura
   é feita direto do armazenamento, sem depender da ordem de montagem.
6. **Corridas do `import()`.** Um pedido de saída (`stopSimulator`) feito enquanto o módulo carrega não
   pode ser desfeito quando o `import()` resolve: `startSimulator` confere se ainda é o pedido mais
   recente antes de trocar o transporte.
7. **Segundo passo dentro do próprio cartão** (`mode="offer"`), sem modal: "Usar o simulador" troca o
   botão pela pergunta "Como quer começar?", com "Fluxo completo" e "Pular para conectado"
   (`secondary`) e "Cancelar" (`text`). O passo é estado local do `SimulatorCard`, então sair da tela
   volta ao primeiro. No modo ativo o cartão não muda.

## Risks / Trade-offs

- Esquecer o simulador habilitado e achar que está no carro → a marca "Simulador" aparece em todas as
  telas e a saída continua na tela ECU.
- `enter()` bloqueado com o simulador habilitado mas não iniciado (falha do `import()`) → em caso de
  falha, apagar a preferência, para a conexão real voltar a funcionar.
- Gravações `_simulador` a cada reload com o automático ligado → aceito, é o comportamento do simulador
  transmitindo.
