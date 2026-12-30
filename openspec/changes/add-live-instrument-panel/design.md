## Objetivo

Ler o motor no carro em painéis de instrumentos com os comportamentos do `mi-dashboard-android`
(capability `dashboard`), gastando pouca bateria.

Critérios do usuário:

- Visual **semelhante** ao do Android, não idêntico.
- Comportamentos e funcionalidades **iguais**.
- Desempenho importa.
- Faixas dos sinais: reaproveitar as de Ajustes.
- Zonas de alerta: as duas origens (limite do widget e alarme) virão logo.
- Tamanhos livres de widget chegam na E6, como no Android.

A referência de comportamento é `mi-dashboard-android/openspec/specs/dashboard/spec.md` e, onde ela
se cala, o código em `app/src/main/java/com/midashboard/ui/dashboard/`.

**Fora da E4:** criar, editar e gerenciar painéis (E6); alarmes, avisos sonoros e botão "Silenciar"
(E7); gravação (E5); widget `COMPARE` (declarado no Android, mas não implementado lá).

## Caminhos considerados

| Caminho | Ganha | Perde |
|---|---|---|
| **A. SVG nos instrumentos, canvas no gráfico (escolhido)** | Controle do que se redesenha; segue os detalhes do Android | Mais código nosso, sobretudo no gráfico |
| B. Tudo em ECharts | Menos código | Várias instâncias ao vivo pesam; zonas, picos e linhas de referência difíceis de igualar |
| C. SVG nos instrumentos, ECharts no gráfico | Gráfico mais rápido de fazer | As colunas de valores por sinal teriam de ser adaptadas à biblioteca |

A escolha é A por causa do critério de desempenho.

## Modelo

O mesmo `DashboardDoc` do Android, em TypeScript, com os mesmos nomes: `id`, `name`, `orientation`,
`columns`, `rows` e `widgets[]` (`id`, `type`, `col`, `row`, `colSpan`, `rowSpan`, `signals`,
`options`). Opções de valor, gauge e barra: `min`, `max`, `redlineMin`, `redlineMax`, `decimals`,
`showPeak`. Opções do gráfico: `showPeak` e, por sinal, `min`, `max`, `decimalPlaces` e `color`.

Os sinais são os nomes do `signalRegistry`. Na E4 os painéis são constantes no código; a E6 passa a
gravá-los.

A faixa de um sinal é, nesta ordem: a opção do widget, a faixa de Ajustes, o padrão do registro.

## Painéis padrão (proposta)

Todos os widgets em 1x1, com `showPeak` ligado e sem limites de alerta (dependem do motor).

| Painel | Retrato | Paisagem | Conteúdo |
|---|---|---|---|
| Valores | 2 × 6 | 4 × 3 | Os onze sinais do painel atual, em valor, mais Pedal |
| Instrumentos | 2 × 3 | 3 × 2 | Gauge RPM e Boost; barra Lambda 1 e CLT; indicador Lambda Loop; valor Batt Volt. |
| Gráficos | 1 × 3 | 3 × 1 | RPM + MAP; Lambda 1 + Lambda Target; Ign. Adv. |

## Comportamento

**Grade.** Ocupa a área visível sem rolar, com células iguais; respeita `colSpan` e `rowSpan`; refaz o
encaixe ao redimensionar.

**Valor, gauge, barra, indicador.** Como na spec do Android:

- Nome e unidade sempre visíveis, discretos.
- Gauge: arco de 270°, valor no centro. Barra: trilho arredondado com uma linha na posição atual.
- O desenho para nos extremos da faixa; o número mostra o valor real.
- Zonas baixa e alta independentes, cada uma só se houver limite.
- Com `showPeak`, gauge e barra marcam o mínimo e o máximo desde o início da leitura.
- Indicador: mostra o texto do estado (hoje, Lambda Loop: OL, CL, CL+AC) ou o número.
- Alerta: valor no limite ou além dele, ou sinal marcado pelo alarme. Indicador e gráfico só olham a
  marca do alarme.

O painel "Valores" também mostra mínimo e máximo em texto, como o painel atual (o Android não mostra
isso no widget de valor).

**Gráfico.** Como na spec do Android:

- Eixo de tempo real; o instante atual fica na borda direita e avança mesmo sem amostra nova.
- Lacuna maior que 3 vezes o intervalo mediano interrompe a linha.
- Cinco linhas de referência igualmente espaçadas; uma coluna de cinco valores por sinal, na cor dele.
- Leitura por sinal: cor, nome, unidade e valor atual; com `showPeak`, máximo e mínimo da janela.
- Cores nunca se repetem no mesmo widget.
- Já abre preenchido com o histórico. O histórico existe no app inteiro, não só enquanto o painel
  está visível, e é apagado quando a leitura para.
- Janela única em Ajustes: 30 s por padrão, de 10 a 120 s.

**Sem dados.** Sem conexão, em handshake ou sem quadro válido há 3 s: todos os widgets mostram "--",
mínimo e máximo zeram e o histórico é apagado. Sinal que nunca chegou mostra "--" só nos widgets dele.
O aviso em texto no topo continua, inclusive com a interface recolhida, assim como a marca do
simulador.

**Sem nunca ter conectado.** Como no Android, os painéis aparecem com "--". O aviso no topo leva à
tela ECU e substitui o estado vazio de hoje.

**Entre painéis.** Deslizar na horizontal vai ao vizinho, sem dar a volta. Indicador de posição
tocável. O painel ativo é lembrado por orientação. Painel sem widgets mostra "sem widgets".

**Recolhimento.** Navegação, barra de título e indicador aparecem ao entrar, ao trocar de painel e a
qualquer toque, e somem após 4 s. Escondidos, não cobrem widgets. O botão de tela cheia continua,
para também esconder a interface do navegador.

**Lista de sinais (proposta).** Continua abaixo da grade, alcançada rolando, e some na tela cheia. O
Android não a tem. Ela mantém os últimos valores quando os dados param, como hoje.

## Showcase

Tela com todos os widgets em tamanhos diversos, para conferir desenho, comportamento e desempenho sem
esperar a edição da E6.

- Abre por um item em Ajustes e não depende de mapa, log ou conexão. Vai também na versão publicada,
  para dar para testar no celular (proposta).
- Usa dados de demonstração próprios, que variam sozinhos, sem tocar na telemetria real (proposta).
- Uma seção por tipo (valor, gauge, barra, gráfico, indicador), cada um em 1×1, 2×1, 1×2, 2×2 e 4×2
  numa grade de 4 colunas, com a célula do mesmo tamanho dos painéis. A tela rola na vertical.
- Estados de exemplo: normal, alerta baixo, alerta alto, sem dados, com picos; no gráfico, um sinal,
  vários sinais e uma lacuna; no indicador, texto de estado e número.

Por isso os widgets recebem a fonte de dados de fora: a telemetria nos Painéis, a demonstração aqui.

## Desempenho

- Um quadro novo não re-renderiza a árvore React dos widgets: cada widget assina o store e altera só o
  próprio nó, e só quando o texto ou a posição mudam.
- Só o painel visível desenha. Vizinhos são desenhados durante o deslize.
- O gráfico redesenha a cada quadro recebido (o Android estima ~10 por segundo). Sem quadro novo,
  avança no máximo 10 vezes por segundo, contra 30 no Android.
- Fora dos Painéis ou com o app em segundo plano, nada é desenhado nem agendado; o histórico
  continua sendo guardado.
- A lista de sinais fora da tela não é redesenhada pelo navegador (`content-visibility`).
- Nenhuma dependência nova.

## Organização

- `frontend/src/live/dashboard/`: modelo, painéis padrão e lógica pura (faixa, fração, alerta, picos,
  histórico, segmentos do gráfico, cores).
- `frontend/src/features/live/dashboard/`: grade, paginação e um componente por tipo de widget.
- `LivePanel.tsx` e `live/panel.ts` saem.

## Testes

A lógica pura em vitest, cobrindo os cenários da spec do Android (faixa, extremos, limites de um lado
só, janela, lacunas, cores repetidas, sem dados). Verificação visual com o simulador em retrato e
paisagem. O consumo de bateria só se confirma no carro.

## Fica a critério de quem implementa

Espessuras, tamanhos de fonte, paleta do gráfico (a partir dos tokens do design system) e a técnica
de deslize.
