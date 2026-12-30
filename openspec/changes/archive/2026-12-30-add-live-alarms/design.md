## Contexto

`liveStore` recebe os quadros da Master e alimenta o `liveFeed` (que calcula os derivados),
qualquer que seja a tela. O feed já expõe `setFlags`/`flags()`, hoje sempre vazio, e os widgets já
desenham limites e a aparência de alarme.

## Objetivos / fora do escopo

Objetivo: avisar o motorista sem que ele precise estar olhando os painéis.

Fora do escopo: notificações do sistema; som com o app em segundo plano ou tela bloqueada;
gravar alarmes no datalog; importar os alarmes do usuário no Android; qualquer
escrita na ECU.

Mudança depois da entrega (pedido do usuário): o app passa a vir com os alarmes iniciais do Android,
semeados uma vez; um padrão apagado não volta.

Falha mesmo funcionando: aviso que cobre a tela sem poder silenciar, ou que toca à toa com o motor
desligado ou sem dados.

## Abordagens

1. **Avaliador central, ligado à telemetria (escolhida).** Vale em qualquer tela e tem relógio
   próprio para duração e silêncio. A lógica é pura e testável sem React.
2. **Avaliar dentro do `feed.push`.** Menos código, mas o feed também serve showcase e prévia do
   editor, e sem quadro novo os tempos não andam.

## Modelo

Alarme: `id`, `nome` (opcional), `descrição` (opcional), `ligado` (padrão sim), `severidade`
(`Warn` | `Crítico`), `som` (padrão sim), `duração mínima` em segundos (padrão 0), e uma ou mais
condições `{ sinal, operador, valor }` com operadores `<`, `<=`, `=`, `≠`, `>=`, `>`.

- Sinais: todos do registro comum, inclusive derivados. O valor é digitado na unidade exibida.
- Sem nome, o alarme é identificado por um resumo gerado ("Lambda 1 > 1,2 por 10 s").
- Não há limite de quantidade. A lista segue a ordem de criação.

## Avaliação

- Entrada: os valores do `liveFeed` (com derivados), a cada quadro e a cada 250 ms.
- Condição sobre sinal ausente é falsa. `=` e `≠` comparam o valor convertido, com tolerância 1e-9.
- Dispara quando todas as condições são verdadeiras sem interrupção pela duração mínima.
- Disparado, permanece ao menos 3 s; voltar a ser verdadeiro renova os 3 s.
- Ordem de urgência: `Crítico` antes de `Warn`, depois o que disparou primeiro.
- Sem transmissão ou "Sem dados": todos os disparos e contagens são zerados na hora. O mesmo se
  passarem mais de 3 s entre duas avaliações (app suspenso).
- Desligar, editar ou apagar um alarme zera o estado dele.
- O simulador dispara alarmes como o carro.

## Avisos

- Um cartão por alarme disparado, com a descrição (senão nome ou resumo), cor e ícone da
  severidade (âmbar com triângulo; vermelho com ícone de alerta) e "Silenciar".
- Camada sobre qualquer tela, abaixo da barra de título, inclusive em tela cheia; pode cobrir a
  barra inferior; rola se não couber; fica abaixo do diálogo de atualização. Sem alarme, não ocupa
  espaço.
- "Silenciar" tira aquele alarme dos cartões, do som e da marcação (`setFlags`) pelo tempo de
  Ajustes (30 s por padrão), mesmo que ele pare e volte. A faixa e a cor por limite dos widgets
  continuam. Não sobrevive a um reload.

## Som

- Web Audio, sem arquivo. Toca só o alarme mais urgente entre os que têm som e não estão
  silenciados: `Warn` 2 bipes, `Crítico` 4 bipes, repetindo com pausa. Troca de alarme corta o
  ciclo na hora.
- O navegador só libera áudio depois de um toque: o app libera no primeiro toque em qualquer lugar.
  Se um alarme com som disparar antes, o cartão mostra "Toque para ativar o som".
- Ao voltar ao primeiro plano, o áudio é retomado.
- iPhone: o alerta toca também com a chave de silencioso ligada. Enquanto há alarme o app assume o
  áudio (`audioSession` `playback`), o que interrompe música e navegação; sem alarme volta a
  `transient`. Decisão do usuário depois de testar no aparelho: a música não tem prioridade.

## Painéis

- Sinais de todo alarme disparado (e não silenciado) vão para `setFlags`.
- Alarme ligado de **uma** condição com `>`/`>=` define o limite alto do sinal; com `<`/`<=`, o
  baixo. Havendo vários, vale o mais restritivo. A duração mínima não atrasa a faixa nem a cor do
  widget, como no Android.
- O limite do próprio widget vale acima do limite do alarme. Os dos painéis padrão continuam só
  visuais.
- No editor, campo de limite em branco indica o valor herdado do alarme. Showcase não muda.

## Telas

- Telemetria: cartões Painéis, Gravações, Datalog e **Alarmes**, nesta ordem.
- `/telemetria/alarmes`: lista com nome ou resumo, severidade e chave liga/desliga; criar; apagar
  com confirmação. Vazia, mostra uma explicação e o botão de criar.
- `/telemetria/alarmes/editar/:id`: campos do modelo, adicionar e remover condições, Salvar e
  Descartar (como no editor de painéis). Só salva com pelo menos uma condição e todas completas.
  Alarme novo começa com uma condição vazia.
- Ajustes: "Silenciar por (s)", de 5 a 600.

## Persistência

`localStorage`, chave `miot:alarms` (alarmes e tempo de silêncio), com a mesma limpeza na leitura
que os painéis. Falha ao gravar não altera a tela.

## A cargo de quem implementa

Desenho interno dos módulos, frequências e tempos dos bipes, textos secundários.

## Testes

Avaliador, limites herdados, ordem de urgência e limpeza dos dados com testes unitários e relógio
injetado. Som, modo silencioso e música só se validam no iPhone e no Android.
