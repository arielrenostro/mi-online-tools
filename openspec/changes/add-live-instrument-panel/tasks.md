# Painéis de instrumentos (E4): plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** trocar o painel fixo por painéis de instrumentos com o comportamento do app Android, e uma tela de showcase.

**Architecture:** lógica pura em `live/dashboard/`, testada em vitest. Os widgets leem de um `TelemetryFeed` (telemetria ou demonstração) e escrevem direto no DOM ou no canvas, sem re-renderizar o React a cada quadro.

**Tech Stack:** React 18, TypeScript, Zustand, Tailwind, SVG, Canvas 2D, Vitest (ambiente `node`, sem testes de DOM).

**Spec:** `design.md` e `specs/*/spec.md` desta pasta.

## Global Constraints

- Nenhuma dependência nova.
- Comportamento igual ao Android (`/home/ariel/Projetos/mi-dashboard-android/app/src/main/java/com/midashboard/ui/dashboard/`); visual apenas semelhante, com os tokens de `frontend/tailwind.config.ts`.
- Sem dados: `"--"`. Textos da interface em português.
- Janela do gráfico: 30 s por padrão, de 10 a 120. Recolhimento: 4000 ms. Lacuna: intervalo maior que 3 × a mediana.
- Um quadro novo não pode re-renderizar componentes React de widget.
- Comandos em `frontend/`: `npm test`, `npm run build`. Os dois passam ao fim de cada tarefa.
- Trabalhar em um branch `feat/live-instrument-panel`. `start-dev.sh` tem uma alteração do usuário: nunca incluir em commit.
- Cada tarefa termina em um commit `feat:`/`docs:` só com os arquivos dela.

## Review Focus

- App volta do segundo plano depois de mais tempo que a janela: nada liga as amostras antigas às novas (tarefas 2 e 3).
- Faixa degenerada (`min >= max`) em opção de widget: fração 0, nunca `NaN` (tarefa 1).
- Widget com sinal desconhecido: mostra `"--"`, não quebra (tarefa 1).
- `miot:dashboards` salvo corrompido ou com id inexistente: cai no primeiro painel e em 30 s (tarefa 4).
- Gráfico com uma ou duas amostras (mediana 0 ou única): um só segmento (tarefa 3).

---

## 1. Modelo e escala

**Files:** Create `frontend/src/live/dashboard/{model,scale}.ts`, `scale.test.ts`.

**Produces:**

```ts
// model.ts
export type Orientation = 'PORTRAIT' | 'LANDSCAPE'
export type WidgetType = 'NUMERIC' | 'GAUGE' | 'BAR' | 'GRAPH' | 'INDICATOR'
export interface GraphSignalRange { min?: number; max?: number; decimalPlaces?: number; color?: string }
export interface WidgetOptions { min?: number; max?: number; redlineMin?: number; redlineMax?: number; decimals?: number; showPeak?: boolean; signalRanges?: Record<string, GraphSignalRange> }
export interface WidgetDoc { id: string; type: WidgetType; col: number; row: number; colSpan: number; rowSpan: number; signals: string[]; options: WidgetOptions }
export interface DashboardDoc { schemaVersion: 2; id: string; name: string; orientation: Orientation; columns: number; rows: number; widgets: WidgetDoc[] }
// scale.ts
export const NO_DATA = '--'
export function widgetRange(signal: string, options: WidgetOptions, overrides: SignalRangeOverrides): SignalRange
export function fraction(value: number, range: SignalRange): number            // 0..1
export function limitZones(range: SignalRange, min?: number, max?: number): { lowEnd?: number; highStart?: number }  // frações
export function atLimit(value: number, min?: number, max?: number): boolean
export function valueText(signal: string, value: number | undefined, decimals?: number): string
```

- [x] 1.1 Escrever `scale.test.ts`:

```ts
expect(widgetRange('RPM', { max: 8000 }, { RPM: { min: 500, max: 6000 } })).toEqual({ min: 500, max: 8000 })
expect(widgetRange('RPM', {}, {})).toEqual({ min: 0, max: 7000 })
expect(widgetRange('Nada', {}, {})).toEqual({ min: 0, max: 100 })
expect(fraction(9000, { min: 0, max: 7000 })).toBe(1)
expect(fraction(-1, { min: 0, max: 7000 })).toBe(0)
expect(fraction(5, { min: 10, max: 10 })).toBe(0)
expect(limitZones({ min: 0, max: 100 }, undefined, 80)).toEqual({ highStart: 0.8 })
expect(limitZones({ min: 0, max: 100 }, 20)).toEqual({ lowEnd: 0.2 })
expect(atLimit(80, undefined, 80)).toBe(true)
expect(atLimit(20, 20, 80)).toBe(true)
expect(atLimit(50, 20, 80)).toBe(false)
expect(atLimit(50)).toBe(false)
expect(valueText('MAP', 101)).toBe('101')
expect(valueText('Lambda Loop', 1)).toBe('CL')
expect(valueText('Lambda 1', 0.98765, 1)).toBe('1.0')
expect(valueText('Nada', 3)).toBe('--')
expect(valueText('RPM', undefined)).toBe('--')
```

- [x] 1.2 Rodar `npm test -- scale` e ver falhar.
- [x] 1.3 Implementar. `valueText` usa o `format` do registro sem o sufixo de unidade (a regra de `panelValue` em `live/panel.ts`); com `decimals`, usa `toFixed`. `widgetRange` resolve `min` e `max` separadamente sobre `resolveRange`.
- [x] 1.4 `npm test && npm run build`; commit.

## 2. Fonte de dados dos widgets

**Files:** Create `frontend/src/live/dashboard/{feed,liveFeed}.ts`, `feed.test.ts`. Modify `frontend/src/store/liveStore.ts`, `liveStore.test.ts`.

**Consumes:** `withDerived` (`live/master/liveValues.ts`), `accumulateExtremes` (`live/master/extremes.ts`).

**Produces:**

```ts
export interface HistoryRow { t: number; values: DatalogRow }
export const HISTORY_MS = 120_000
export interface TelemetryFeed {
  push(frame: DatalogRow, t: number): void   // t monotônico em ms (performance.now())
  clear(): void                              // valores, extremos, histórico e marcas
  setFlags(signals: readonly string[]): void // sinais em alarme (vazio na telemetria até a E7)
  subscribe(listener: () => void): () => void
  values(): DatalogRow | null
  extremes(): Extremes
  flags(): ReadonlySet<string>
  history(): readonly HistoryRow[]
}
export function createFeed(derive: (received: DatalogRow) => DatalogRow): TelemetryFeed
export const liveFeed: TelemetryFeed   // liveFeed.ts, deriva com as constantes atuais
```

`push` junta o quadro aos recebidos desde o último `clear`, deriva, guarda a linha completa e descarta linhas mais velhas que `HISTORY_MS` em relação à nova. `clear` numa fonte já vazia não avisa ninguém.

- [x] 2.1 Testes em `feed.test.ts` (com `derive = r => r`):

```ts
feed.push({ timestamp_ms: 0, RPM: 1000 }, 0); feed.push({ timestamp_ms: 0, CLT: 90 }, 100)
expect(feed.values()).toMatchObject({ RPM: 1000, CLT: 90 })
feed.push({ timestamp_ms: 0, RPM: 500 }, 200)
expect(feed.extremes().RPM).toEqual({ min: 500, max: 1000 })
expect(feed.history()).toHaveLength(3)
feed.push({ timestamp_ms: 0, RPM: 800 }, 200_000)
expect(feed.history()).toHaveLength(1)          // volta do segundo plano
feed.clear()
expect([feed.values(), feed.extremes(), feed.history()]).toEqual([null, {}, []])
```

- [x] 2.2 Em `liveStore.test.ts`, acrescentar: conectado ao simulador, `liveFeed.values()` tem `RPM`; depois de `s().cancel()`, `liveFeed.values()` é `null` e `t().values` continua preenchido.
- [x] 2.3 Ver falhar; implementar. Na `liveStore`: `onFrame` faz `liveFeed.push` só com a fase `streaming`; `onStatus` com fase diferente de `streaming` e `clearValues` chamam `liveFeed.clear()`.
- [x] 2.4 `npm test && npm run build`; commit.

## 3. Lógica do gráfico

**Files:** Create `frontend/src/live/dashboard/graph.ts`, `graph.test.ts`.

**Produces:**

```ts
export interface Point { t: number; v: number }
export const SERIES_COLORS = ['#40C4FF', '#FFD740', '#E040FB', '#FF6E40', '#B388FF', '#69F0AE', '#FF5252']
export function seriesPoints(rows: readonly HistoryRow[], signal: string, from: number): Point[]
export function segments(points: readonly Point[]): Point[][]
export function windowExtremes(points: readonly Point[]): { min: number; max: number } | null
export function referenceValues(range: SignalRange): number[]          // 0, 25, 50, 75, 100%
export function scaleText(v: number, decimals?: number): string        // padrão 1, sem zeros à direita
export function seriesColors(signals: readonly string[], overrides?: Record<string, GraphSignalRange>): string[]
```

- [x] 3.1 Testes:

```ts
const at = (...ts: number[]) => ts.map(t => ({ t, v: 1 }))
expect(segments(at(0, 100, 200, 900, 1000)).map(s => s.length)).toEqual([3, 2])
expect(segments(at(0))).toHaveLength(1)
expect(segments(at(0, 5000))).toHaveLength(1)
expect(segments([])).toEqual([])
expect(referenceValues({ min: 0, max: 200 })).toEqual([0, 50, 100, 150, 200])
expect(scaleText(4213)).toBe('4213'); expect(scaleText(0.98, 2)).toBe('0.98'); expect(scaleText(1, 1)).toBe('1')
expect(windowExtremes([])).toBeNull()
const c = seriesColors(['a', 'b'], { a: { color: '#FFD740' } })
expect(c[0]).toBe('#FFD740'); expect(c[1]).not.toBe('#FFD740')
```

`seriesPoints`: linhas sem o sinal são puladas e nada anterior a `from` entra (testar os dois).

- [x] 3.2 Ver falhar; implementar. A cor base é `SERIES_COLORS[i % 7]`; repetida, pega a próxima não usada.
- [x] 3.3 `npm test && npm run build`; commit.

## 4. Preferências e Ajustes

**Files:** Create `frontend/src/store/dashboardStore.ts`, `dashboardStore.test.ts`, `frontend/src/features/settings/GraphWindowPanel.tsx`. Modify `frontend/src/persistence/sessionRestorer.ts`, `frontend/src/pages/SettingsPage.tsx`, `frontend/src/features/settings/SignalRangesPanel.tsx` (o texto passa a citar os widgets ao vivo).

**Produces:**

```ts
export const DASHBOARDS_KEY = 'miot:dashboards'
export const useDashboardStore  // { graphWindowSeconds: number; active: Partial<Record<Orientation, string>>;
                                //   setGraphWindowSeconds(n): void; setActive(o, id): void; hydrate(saved: unknown): void }
```

- [x] 4.1 Testes: padrão 30; `set(500)` → 120; `set(3)` → 10; `set(45.6)` → 46; `hydrate` com `null`, `'x'`, `{ graphWindowSeconds: 'a', active: 7 }` mantém 30 e `{}`; `setActive('PORTRAIT','graficos')` grava em `localStorage` (usar o stub dos testes de store existentes).
- [x] 4.2 Ver falhar; implementar store e restauração (mesmo padrão de `restoreSignalRanges`).
- [x] 4.3 `GraphWindowPanel`: seção "Gráficos ao vivo" com o campo "Janela de tempo", unidade `s`, no visual de `WeightingPanel`. Não usar `DraftNumberField`: ele grava a cada tecla e o limite de 10 estragaria a digitação. O campo tem texto local, grava ao sair dele ou no Enter e passa a mostrar o valor limitado.
- [x] 4.4 `npm test && npm run build`; commit.

## 5. Widgets de valor e grade

**Files:** Create `frontend/src/features/live/dashboard/{DashboardGrid,NumericWidget,GaugeWidget,BarWidget,IndicatorWidget}.tsx`, `useFeed.ts`.

**Consumes:** tarefas 1 e 2.

**Produces:**

```ts
export interface WidgetProps { widget: WidgetDoc; feed: TelemetryFeed; active: boolean }
export function useFeed(feed: TelemetryFeed, active: boolean, draw: () => void): void
export function DashboardGrid(props: { doc: DashboardDoc; feed: TelemetryFeed; active: boolean }): JSX.Element
```

`useFeed` desenha ao montar, ao ficar ativo, a cada aviso da fonte, quando as faixas de Ajustes mudam e quando o documento volta a ficar visível; com `active` falso ou documento escondido, não desenha. `DashboardGrid` usa CSS grid com `gridColumn`/`gridRow` a partir de `col/row/colSpan/rowSpan`, cortados na grade; sem widgets, mostra "sem widgets". Tipo `GRAPH` fica vazio até a tarefa 6.

- [x] 5.1 Implementar os quatro widgets conforme `specs/live-dashboard` e os arquivos `*WidgetView.kt`: gauge de 270° começando em 135°, traço de 11% do lado menor; barra com metade da altura, linha da posição e marcas recortadas pelo trilho; valor com mínimo e máximo em texto quando `showPeak`. Só escrever no DOM quando o texto, o atributo ou a classe mudar. Alarme: `atLimit(...) || feed.flags().has(sinal)`; o indicador só olha a marca.
- [x] 5.2 `npm test && npm run build`; commit. A conferência visual é na tarefa 7.

## 6. Widget de gráfico

**Files:** Create `frontend/src/features/live/dashboard/GraphWidget.tsx`. Modify `DashboardGrid.tsx`.

**Consumes:** `graph.ts`, `useDashboardStore.graphWindowSeconds`, `useFeed`.

- [x] 6.1 Canvas 2D dimensionado por `ResizeObserver` e `devicePixelRatio`. Ordem: cinco linhas, colunas de valores por sinal (da direita para a esquerda; o rótulo de cima fica abaixo da linha), traços por `segments`, leitura por sinal no canto superior esquerdo. Eixo X: `[agora − janela, agora]`, com `performance.now()`.
- [x] 6.2 Redesenhar a cada aviso da fonte; sem aviso há 100 ms e com histórico, avançar por `setTimeout` de 100 ms. Nenhum temporizador com `active` falso, documento escondido ou histórico vazio.
- [x] 6.3 `npm test && npm run build`; commit.

## 7. Showcase

**Files:** Create `frontend/src/live/dashboard/{demo,showcase}.ts`, `showcase.test.ts`, `frontend/src/pages/ShowcasePage.tsx`. Modify `frontend/src/App.tsx` (rota `settings/showcase`), `utils/navigation.ts` (título "Showcase", voltar para `/settings`) e seu teste, `pages/SettingsPage.tsx` (item que abre a tela).

**Produces:**

```ts
export function demoFrame(t: number): DatalogRow        // determinístico
export function createDemoFeeds(now: number): { live: TelemetryFeed; alert: TelemetryFeed; empty: TelemetryFeed }
export const SHOWCASE_SIZES = [[1,1],[2,1],[1,2],[2,2],[4,2]] as const
export const SHOWCASE_SECTIONS: { title: string; docs: { label: string; feed: 'live'|'alert'|'empty'; doc: DashboardDoc }[] }[]
```

`live` já nasce com 30 s de histórico com uma lacuna de 3 s; `alert` tem valores fixos e a marca de alarme ligada em um sinal; `empty` nunca recebe nada.

- [x] 7.1 Testes: cada uma das cinco seções cobre os cinco tamanhos; nenhum widget ultrapassa as 4 colunas; todos os sinais citados existem em `SIGNAL_MAP`; `demoFrame(0)` e `demoFrame(5000)` diferem e têm os sinais citados; `createDemoFeeds(60_000).live.history()` tem uma lacuna maior que 2000 ms; `empty.values()` é `null`. Em `navigation.test.ts`: `screenInfo('/settings/showcase')` é `{ title: 'Showcase', back: '/settings' }` e `destinationFor` é `'ajustes'`.
- [x] 7.2 Ver falhar; implementar os dados e a página (rolagem vertical; altura da célula = altura visível ÷ 6 em retrato, ÷ 3 em paisagem). A página empurra um quadro de demonstração a cada 100 ms enquanto visível e para ao sair.
- [x] 7.3 `npm run dev`; conferir no navegador, em 390×844 e 844×390: os cinco tipos nos cinco tamanhos sem texto cortado; zonas baixa e alta; `"--"`; lacuna no gráfico; sinais de cor diferente. Corrigir o que falhar.
- [x] 7.4 `npm test && npm run build`; commit.

## 8. Painéis

**Files:** Create `frontend/src/live/dashboard/defaults.ts`, `defaults.test.ts`, `frontend/src/features/live/dashboard/DashboardPager.tsx`. Modify `frontend/src/pages/PaineisPage.tsx`, `store/telemetryStore.ts` e `liveStore.ts` (retirar `extremes`) com seus testes. Delete `features/live/LivePanel.tsx`, `live/panel.ts`, `panel.test.ts`, `components/ui/ValueCell.tsx` (se sem outro uso).

**Produces:**

```ts
export const DEFAULT_DASHBOARDS: DashboardDoc[]   // ids: valores|instrumentos|graficos + '-p' ou '-l'
export function dashboardsFor(o: Orientation): DashboardDoc[]
export function activeIndex(docs: DashboardDoc[], id: string | undefined): number   // 0 se não achar
export function DashboardPager(props: { docs; feed; index: number; onIndex(i: number): void; dotsVisible: boolean }): JSX.Element
```

- [x] 8.1 Testes: três painéis por orientação, nesta ordem, com as grades e sinais de `specs/live-dashboard` ("Default dashboards"); todos 1×1, `showPeak`, sem limites, sem sobreposição; `activeIndex(docs, 'x')` é 0.
- [x] 8.2 Ver falhar; implementar. Pager com `scroll-snap` horizontal (sem dar a volta), pontos tocáveis, `IntersectionObserver` definindo quais páginas estão `active`. Trocar de orientação (`matchMedia('(orientation: portrait)')`) reposiciona no painel ativo dela.
- [x] 8.3 `PaineisPage`: grade sempre presente, ocupando `100cqh`; aviso no topo quando não há dados, com link "Conectar na ECU" quando desconectado; `SignalList` abaixo (com `content-visibility: auto`) só com `connected || hasValues` e fora da tela cheia; o `EmptyState` sai.
- [x] 8.4 Conferir no navegador com o simulador: deslizar, pontos, rotação, recarregar mantém o painel, desconectar mostra `"--"` e a lista mantém os valores.
- [x] 8.5 `npm test && npm run build`; commit.

## 9. Recolhimento

**Files:** Create `frontend/src/live/dashboard/autoHide.ts`, `autoHide.test.ts`, `frontend/src/hooks/useAutoHideChrome.ts`. Modify `components/shell/AppShell.tsx`, `pages/PaineisPage.tsx`.

**Produces:**

```ts
export const AUTO_HIDE_MS = 4000
export function createAutoHide(onChange: (hidden: boolean) => void, ms?: number): { reveal(): void; stop(): void }  // stop mostra tudo
// ShellContext ganha: chromeHidden: boolean; revealChrome(): void
```

- [x] 9.1 Testes com fake timers: após `reveal()` e 3999 ms nada muda; aos 4000 `onChange(true)`; um `reveal()` no meio reinicia; `stop()` chama `onChange(false)` e não agenda mais.
- [x] 9.2 Ver falhar; implementar. Só em `PAINEIS_PATH`: revela ao entrar, ao trocar de painel e em `pointerdown`; escondidos, `NavBar`, `TitleBar` e os pontos saem do layout. Aviso e marca do simulador continuam visíveis.
- [x] 9.3 Conferir no navegador; `npm test && npm run build`; commit.

## 10. Documentação e conferência final

**Files:** Modify `specs/live-roadmap.md`, `CLAUDE.md` (índice: `live-dashboard` no lugar de `live-panel`), `frontend/CLAUDE.md`, `specs/architecture/overview.md` (se citar o painel).

- [x] 10.1 Atualizar os documentos; E4 marcada como implementada, pendente de validação no carro.
- [x] 10.2 `openspec validate add-live-instrument-panel`, `npm test`, `npm run build`; commit.
- [ ] 10.3 Pedir ao usuário a validação no carro (leitura e consumo de bateria). Só depois arquivar a change; no arquivamento, remover `openspec/specs/live-panel/`, que fica sem requisitos.
