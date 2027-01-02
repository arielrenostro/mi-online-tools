# Master Injection Online Tools

App web de auto-tuning de mapas de ECU MasterInjection: importa mapa + datalogs → analisa desvios de lambda → sugere correções no mapa VE.

## IMPORTANT — Specs e código andam juntos

**Sempre que alterar um trecho de código, atualize na MESMA mudança a(s) spec(s) correspondente(s) em `specs/` para refletir o novo comportamento.** Specs e código DEVEM permanecer sincronizados — uma spec desatualizada é um bug. Antes de mexer em qualquer código, **localize a spec relevante no índice abaixo e leia-a**; depois de mexer, verifique se a spec ainda descreve a realidade e edite-a se necessário.

## IMPORTANT — Avisos são toasts

Toda informação ao usuário (resultado de uma ação, sucesso ou erro) é um **toast**
(`toastInfo`/`toastError` em `frontend/src/store/toastStore.ts`). NÃO crie cards ou faixas na tela
para informar algo. Uma exceção pode ser proposta, mas precisa da autorização do usuário, caso a caso.
Regra já autorizada: erro ou aviso de um valor digitado é marcado **no próprio campo**, em qualquer
tela; o resultado de uma ação continua sendo toast.
As exceções já autorizadas estão na spec `design-system`, requisito "Messages are toasts".

## IMPORTANT — Anatomia das abas de Mapa

Toda aba de Mapa que edita valores segue a capability `mapa-layout`, nesta ordem: **barra única**
(`MapToolbar`: ECU/Arquivo, origem, Copiar, Ler, Gravar, desfazer, refazer), **conteúdo editável** e
**extras**. Curvas e campos soltos mostram a referência sobreposta; tabelas 16×16, na seção recolhível
"Comparar com a referência" acima da edição. Em tela estreita, uma coluna só e o gráfico abaixo da
tabela. Não repita os botões da barra em outro lugar da aba.

## IMPORTANT — Assunto com vários itens e valores com gráfico

Padrão do projeto, escrito na spec `design-system`: um assunto com vários conteúdos é **uma aba com menu de miniaturas**
(`ItemMenu`), sem segundo nível de abas; valores ficam à **esquerda** do gráfico e, sem largura, o
gráfico vai **embaixo**, nunca em cima; ações da tabela e chaves do gráfico ficam numa
linha, cada grupo sobre o seu objeto; uma curva é uma tabela vertical com os valores coloridos
(`CurveView`). Ajustes soltos pequenos (poucos campos ou um gráfico pequeno) NÃO vão para menu:
ficam juntos numa tela, em seções com título e uma barra só ("Ajustes do motor").

## IMPORTANT — Versões e deploy

Versão `X.Y.Z` com tag `vX.Y.Z`. Para commit, push e versão use a skill `/release`, que sempre
pergunta se precisa de versão nova. Não crie tag nem altere a versão fora dela, e não contorne a
trava do `make deploy`: todo deploy exige uma versão nova.

## Índice de specs

Mapa "assunto / área de código → arquivo(s) de spec". Use-o para achar a spec certa antes de codar.

**Frontend:** todo o comportamento do navegador (telas, abas, componentes compartilhados,
navegação, persistência) vive como capabilities do OpenSpec em `openspec/specs/<capability>/spec.md`,
no formato Purpose + Requirements + Scenarios (`WHEN`/`THEN`). Rode `openspec list --specs` para o
índice ou `openspec show <capability> --type spec` para o conteúdo completo. Estrutura de pastas,
dependências e tipos TypeScript não são duplicados como spec — são deriváveis lendo o código.

### Frontend — capabilities (OpenSpec)

| Capability | Cobre |
|------|-------|
| `home` | Tela Início (`/`): estado da conexão, cards das áreas, arquivos soltos |
| `app-shell` | Destinos de navegação, barra/trilho, barra de título, tela Telemetria, indicador de conexão, modo de tela cheia |
| `design-system` | Tokens (cores, espaçamento, cantos, densidades) e componentes base |
| `map-import-export` | Parsing/exportação client-side do CSV de mapa |
| `datalog-import` | Parsing client-side do CSV de datalog; aba Logs (só inventário de logs) |
| `datalog-recordings` | Tela Gravações (Telemetria): gravação atual e datalogs gravados (abrir, compartilhar, apagar) |
| `datalog-timeline` | TimeRail: cursor, seleção de intervalo, sparkline, múltiplos logs |
| `datalog-dashboard` | Aba Dashboard |
| `datalog-charts` | Aba Gráficos: painéis sincronizados, sidebar de sinais |
| `datalog-table` | Aba Dados: tabela, colunas, exportação CSV |
| `datalog-filter` | Filtro único do Datalog (modal no cabeçalho): critérios ligáveis em AND, mesma máscara para destaque e para gerar run, padrão, rascunho/Aplicar, "Mostrar pontos filtrados", persistência |
| `correction-runs` | Run de correção (compilado independente dos logs), histórico de 10, nome editável, compatibilidade por breakpoints, botão "Gerar Correção" no cabeçalho do Datalog, toast/indicador, seletor na aba Combustível (Mapa VE) |
| `app-settings` | Tela Configurações (destino "Ajustes", sem guard): Constantes do motor, a constante k de confiança do Ponderado e a faixa (mín/máx) dos sinais nos gráficos |
| `datalog-constants` | Constantes (tela Configurações): cilindrada/AFR/BSFC, calibração de VE (k), sinais de runtime VE Lambda Corrigido, Potência, Torque e o hover que indica a origem deles |
| `datalog-dyno` | Aba Dinamômetro: curva potência/torque × RPM (Roda/Motor, Bruto/Suavizado, filtros próprios) |
| `datalog-xy` | Aba XY: nuvem de pontos de um sinal X contra um ou mais Y (eixo por sinal), com o filtro único, a seleção da TimeRail e o cursor |
| `heatmap-editing` | Contrato compartilhado de edição de tabela N×M (seleção, atalhos, undo/redo) |
| `mapa-arquivo` | Aba Geral do Mapa (rota `/mapa/arquivo`): importar, copiar tudo, gravar tudo, exportar, remover e informações (livre de guard) |
| `mapa-layout` | Anatomia comum das abas de Mapa: barra única, onde fica a referência, tela estreita |
| `map-reference` | Referências ECU e arquivo, separadas da edição; seletor de origem, "Copiar referência" |
| `ecu-map-write` | Gravar a edição na RAM da ECU (com eco) e, à parte, salvar na memória (`#D04`) |
| `mapa-ve` | Aba VE: edição manual, referência, seção de correção (sempre presente, com estado vazio explicativo) |
| `mapa-ve-correction` | Atribuição bilinear + estatísticas por célula, heatmaps de correção (Direta/Ponderado/Amostras), proveniência e aplicação no mapa VE |
| `mapa-ignition` | Aba Ignição: edição manual e gráfico |
| `mapa-lambda` | Aba Lambda: edição manual em λ e gráfico |
| `map-settings` | Ajustes soltos do mapa (linhas `#X`): campos e posições, referências e edição, validação |
| `mapa-motor` | Aba Ajustes do motor: uma tela com seções tituladas, barra e desfazer únicos; Injeção, Partida, Sensores e Câmbio |
| `mapa-compensacoes` | Menu de itens de Combustível e Ignição e as sete curvas de compensação |
| `mapa-boost` | Aba Boost: pressão por marcha, por rotação, overboost e controle da válvula |
| `mapa-acelerador` | Aba Acelerador: resposta do pedal (`#T03`), Modo 1 e Modo 2, sobre um eixo de pedal fixo |
| `mapa-aceleracao` | Seção Ac. Rápida: rampas, enriquecimento e kick |
| `mapa-rotacao` | Seção Rotação: shift light, RPM máximo e rotação na lenta × CLT |
| `navigation-guards` | Rotas, guard `RequireLog` (o Mapa não tem pré-requisito) |
| `session-persistence` | O que sobrevive a um reload, ordem de restauração, migração do snapshot antigo, runs nunca invalidados |
| `live-connection` | Tela ECU: escolha entre ponte ESP32 e porta serial (Bluetooth direto), busca e pareamento da Master, ajuda de conexão, tela ligada, simulador |
| `live-telemetry` | Handshake `#D50`/`#D01`/`#D00`, quadros da Master, lista de sinais ao vivo, detalhes da conexão |
| `live-dashboard` | Painéis: grades de widgets (valor, gauge, barra, gráfico, indicador), painéis padrão, deslizar, sem dados, showcase |
| `live-dashboard-editing` | Lista de painéis (criar, renomear, reordenar, apagar) e editor (widgets, grade, salvar/descartar) |
| `live-recording` | Gravação do datalog ao vivo: controles, automático, continuidade, formato do CSV |
| `ecu-map-read` | Ler da ECU (por tela e tudo) para a referência ECU, sem tocar na edição; simulador |
| `live-phase` | Tela ECU: leitura e inversão da fase do motor (sem gravar na memória) |
| `live-lambda-loop` | Tela ECU: abrir (com confirmação) e fechar a malha lambda; o eco é o resultado, sem guardar estado |
| `live-alarms` | Alarmes: condições, duração, silêncio, cartões sobre qualquer tela, som, tela Alarmes (Telemetria) |
| `pwa` | App instalável (manifest), service worker offline, aviso de versão nova, cache dos arquivos de update |

### Geral

| Spec | Cobre |
|------|-------|
| `specs/overview.md` | Visão geral do projeto, escopo da v1, roadmap, usuários-alvo |
| `specs/ecu-map-roadmap.md` | Entregáveis priorizados para ler, editar e gravar o mapa da ECU, com referências |

### Formatos MasterInjection (`*/parsers/`)

| Spec | Cobre |
|------|-------|
| `specs/master/datalog.md` | Formato CSV do datalog, colunas, conversões raw→real (usado pelo parser client-side) |

### Arquitetura — geral

| Spec | Cobre |
|------|-------|
| `specs/architecture/architecture.md` | Ponteiro para o spec detalhado de arquitetura |
| `specs/architecture/overview.md` | Stack, fluxo de dados, persistência, fronteiras |

## Subprojetos

App 100% frontend — sem backend, sem serviço, sem variáveis de ambiente de runtime.

| Pasta | Stack | Docs |
|-------|-------|------|
| `frontend/` | React 18 + TypeScript + Vite + Tailwind + Zustand | [frontend/CLAUDE.md](frontend/CLAUDE.md) |
| `tools/ecu-simulator/` | PowerShell (Windows): faz o papel da ECU para o software oficial | [README](tools/ecu-simulator/README.md) |

```bash
# Frontend (5173)
cd frontend && npm install && npm run dev
```

## Decisões arquiteturais

- **Sem backend.** Um motor de auto-tuning no servidor existiu, nunca funcionou bem na prática e foi
  removido — a correção do mapa VE é calculada inteiramente no cliente (ver `correction-runs` e `mapa-ve-correction`).
- **Parsing é sempre client-side.** `parseMapClient` e `parseDatalogClient` rodam no browser; nada é
  enviado a nenhum servidor.
- **Frontend é a única fonte de verdade.** Mapa, logs, edições, o filtro e o histórico de runs de
  correção vivem em IndexedDB/localStorage no navegador do usuário.
