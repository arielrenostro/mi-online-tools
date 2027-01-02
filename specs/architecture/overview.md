# Arquitetura — Visão Geral

App 100% client-side (SPA estática, sem backend). Specs detalhadas de comportamento vivem como
capabilities do OpenSpec em `openspec/specs/` (`openspec list --specs`).

## Stack tecnológico

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Estilo | Tailwind CSS + shadcn/ui |
| Gráficos | ECharts (via echarts-for-react) — heatmap, zoom, seleção, tooltip sincronizado |
| Estado global | Zustand — fatias independentes por domínio |
| Roteamento | React Router (hash router, URLs `/#/...`) — rotas aninhadas e guards; funciona em hospedagem estática sem fallback para `index.html` |
| Armazenamento | IndexedDB + localStorage — sem backend, sem banco de dados |

## Versões e deploy

A versão `X.Y.Z` vive em `frontend/package.json` e é marcada com a tag `vX.Y.Z` (skill `/release`). O push da tag cria a release no GitHub (`.github/workflows/release.yml`).
O `make deploy` (S3 + CloudFront) é bloqueado por `tools/release/check-deploy.sh` quando há mudança
sem commit, o HEAD não tem a tag da versão, a tag não está no GitHub ou a versão já é a publicada
(`version.txt` no bucket, enviado ao fim do upload). Se o upload falhar no meio, a mesma versão pode
ser publicada de novo.

## Modelo de sessão

Não há servidor. O **frontend é a única fonte de verdade** do estado (mapa, datalogs, edições
manuais, filtros e resultado de correção, layout). Fechar o navegador, reiniciar o computador ou
perder conexão de rede não afeta nada — o app não depende de rede após o load inicial. A exceção são as
telas "ECU" e "Painéis", que falam com a Master pela ponte ESP32 na rede local (`wss://192.168.4.1/ws`) ou
direto por Bluetooth serial (Web Serial, `serialClient.ts`): `src/live/`
(protocolo, transporte, cliente, sessão com a Master e simulador, sem React) → `store/liveStore.ts` →
`store/telemetryStore.ts` → telas. Os valores ao vivo usam o mesmo registro de sinais do datalog e não
são persistidos.

## Fronteira de responsabilidades

| Responsabilidade | Camada |
|-----------------|--------|
| Parsing de CSV (mapa e datalog) + conversão raw→real | Frontend, 100% client-side |
| Filtragem de pontos, atribuição bilinear, agregação por célula, cálculo de fator de correção | Frontend (`utils/correctionFilters.ts`, `utils/correctionGeneration.ts`) |
| Exportação do CSV atualizado | Frontend (`mapExporter.ts`) |
| Estado da sessão (edições, filtros, layout) | Frontend |
| Renderização de heatmaps e gráficos | Frontend |
| Validação de input de célula (100–9999) | Frontend |
| Ordenação/seleção de logs e seleção de intervalo | Frontend |

## Persistência de estado no frontend

O usuário pode fechar o navegador, dar F5 ou reiniciar o computador e **retomar de onde parou** —
sem reimportar arquivos e sem perder edições.

| Dado | Mecanismo | Motivo |
|------|-----------|--------|
| CSV dos arquivos (mapa + logs) | IndexedDB (blobs) | Tamanho de MB |
| Modelos parseados (MapModel, DatalogModel) | IndexedDB (JSON) | Evita re-parse |
| Mapa editável atual | IndexedDB (JSON) | Trabalho do usuário |
| Último snapshot de correção VE (com proveniência) | IndexedDB (JSON) | Pode ser grande |
| Filtros de correção, toggle de visibilidade, ordem/enabled dos logs, layout/abas/colunas | localStorage | Pequenos; leitura síncrona na inicialização |

Na inicialização, o `sessionRestorer` lê o localStorage e o IndexedDB e popula os stores — sem
nenhuma chamada de rede. Detalhes em [frontend/persistence.md](frontend/persistence.md).

## Fluxo principal de dados

1. **Upload do mapa** — parseado no browser; o `MapModel` vai para `useMapStore` e o IndexedDB.
2. **Upload de datalog(s)** — parseado no browser (`parseDatalogClient`); o `DatalogModel` vai para
   `useLogStore` e o IndexedDB.
3. **Configurar filtros e gerar correção** — filtros de correção (aba Logs) recortam o conjunto de
   pontos ao vivo; "Gerar fator de correção" roda a atribuição bilinear + agregação por célula
   inteiramente no browser e produz um snapshot (ver `openspec/specs/tuning-ve-correction`).
4. **Aplicar correções** — multiplica cada célula do mapa editável pelo fator do snapshot.
5. **Exportar mapa** — exportação client-side (`mapExporter`): gera o CSV substituindo as linhas
   dos mapas editados (`#F`/`#I`/`#A`), mantendo as demais intactas.
