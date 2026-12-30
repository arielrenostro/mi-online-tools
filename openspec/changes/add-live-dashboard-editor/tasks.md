# Editor de painéis (E6): plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** o usuário criar, editar, ordenar e apagar os próprios painéis, como no app Android.

**Architecture:** operações puras sobre `DashboardDoc` em `live/dashboard/`, testadas em vitest; a `dashboardStore` guarda a lista; duas telas novas (lista e editor) reaproveitam `DashboardGrid` na prévia.

**Tech Stack:** React 18, TypeScript, Zustand, react-router 6 (hash), Tailwind, Vitest (ambiente `node`, sem testes de DOM).

**Spec:** `design.md` e `specs/*/spec.md` desta pasta.

## Global Constraints

- Nenhuma dependência nova.
- Grade: 1–8 colunas, 1–12 linhas. Gráfico: 1–7 sinais. Casas: inteiro de 0 a 3.
- Painel novo: 2×3 em retrato, 3×2 em paisagem, sem widgets. Widget novo: 1×1, `showPeak: true`.
- Textos da interface em português. Peças de `components/ui/`; confirmações com `components/ui/Dialog`.
- Comandos em `frontend/`: `npm test`, `npm run build`. Os dois passam ao fim de cada tarefa.
- Trabalhar no branch `feat/live-dashboard-editor`. `start-dev.sh` tem uma alteração do usuário: nunca incluir em commit.
- Cada tarefa termina em um commit `feat:`/`docs:` só com os arquivos dela. A tarefa 1 começa com um commit `docs: propose the live dashboard editor change` desta pasta.

## Review Focus

- Painéis gravados corrompidos (widget sobreposto, fora da grade, id repetido, JSON de outro formato): descarta só o inválido, nunca quebra a tela (tarefa 2).
- `localStorage` recusa a escrita: o editor continua aberto e avisa (tarefa 3).
- Teclado brasileiro digita "0,8": o campo aceita (tarefa 1).
- Widget com sinal que o app não conhece mais: abre no editor e salva sem erro (tarefa 1).
- Girar o celular no meio da edição: a cópia de trabalho continua (tarefa 6, verificação manual).

---

## 1. Operações sobre um painel

**Files:** Create `frontend/src/live/dashboard/{edit,options}.ts`, `edit.test.ts`, `options.test.ts`.

**Produces:**

```ts
// edit.ts
export const MAX_COLUMNS = 8, MAX_ROWS = 12
export type Rect = Pick<WidgetDoc, 'col' | 'row' | 'colSpan' | 'rowSpan'>
export function fits(doc: DashboardDoc, rect: Rect, ignoreId?: string): boolean
export function widgetAt(doc: DashboardDoc, col: number, row: number): WidgetDoc | undefined
export function nudge(rect: Rect, field: keyof Rect, delta: 1 | -1): Rect
export function putWidget(doc: DashboardDoc, widget: WidgetDoc): DashboardDoc   // troca pelo id ou acrescenta
export function removeWidget(doc: DashboardDoc, id: string): DashboardDoc
export function blockers(doc: DashboardDoc, columns: number, rows: number): string[]  // ids que ficariam de fora
export function resizeGrid(doc: DashboardDoc, columns: number, rows: number): DashboardDoc | null
// options.ts
export const MAX_GRAPH_SIGNALS = 7
export function newWidget(id: string, type: WidgetType, col: number, row: number, signals: string[]): WidgetDoc
export function changeType(widget: WidgetDoc, type: WidgetType): WidgetDoc
export function changeSignal(widget: WidgetDoc, signal: string): WidgetDoc      // tipos de um sinal
export function setGraphSignals(widget: WidgetDoc, signals: string[]): WidgetDoc
export function parseOptional(text: string): number | undefined | null          // '' → undefined; inválido → null
export function validateWidget(widget: WidgetDoc, overrides: SignalRangeOverrides): string | null  // mensagem de erro
```

- [x] 1.1 `edit.test.ts`, sobre um painel 3×3 com `a` em (0,0) 2×1 e `b` em (2,2) 1×1:

```ts
expect(fits(doc, { col: 1, row: 0, colSpan: 1, rowSpan: 1 })).toBe(false)
expect(fits(doc, { col: 1, row: 0, colSpan: 1, rowSpan: 1 }, 'a')).toBe(true)
expect(fits(doc, { col: 2, row: 0, colSpan: 2, rowSpan: 1 })).toBe(false)   // sai da grade
expect(fits(doc, { col: -1, row: 0, colSpan: 1, rowSpan: 1 })).toBe(false)
expect(fits(doc, { col: 0, row: 1, colSpan: 0, rowSpan: 1 })).toBe(false)
expect(widgetAt(doc, 1, 0)?.id).toBe('a')
expect(widgetAt(doc, 1, 1)).toBeUndefined()
expect(nudge({ col: 0, row: 0, colSpan: 1, rowSpan: 1 }, 'colSpan', 1).colSpan).toBe(2)
expect(blockers(doc, 3, 2)).toEqual(['b'])
expect(resizeGrid(doc, 3, 2)).toBeNull()
expect(resizeGrid(doc, 9, 3)).toBeNull()
expect(resizeGrid(doc, 3, 0)).toBeNull()
expect(resizeGrid(doc, 8, 12)).toMatchObject({ columns: 8, rows: 12, widgets: doc.widgets })
expect(putWidget(doc, { ...b, col: 0, row: 1 }).widgets).toHaveLength(2)
expect(removeWidget(doc, 'a').widgets.map(w => w.id)).toEqual(['b'])
```

- [x] 1.2 `options.test.ts`, com `gauge = { type: 'GAUGE', signals: ['RPM'], options: { min: 0, redlineMax: 6000, decimals: 0, showPeak: false } }`:

```ts
expect(newWidget('x', 'BAR', 1, 2, ['CLT'])).toEqual({ id: 'x', type: 'BAR', col: 1, row: 2, colSpan: 1, rowSpan: 1, signals: ['CLT'], options: { showPeak: true } })
expect(changeType(gauge, 'INDICATOR').options).toEqual(gauge.options)
expect(changeType(gauge, 'GRAPH')).toMatchObject({ signals: ['RPM'], options: { showPeak: true } })
expect(changeType({ ...gauge, type: 'GRAPH', signals: ['MAP', 'RPM'] }, 'BAR').signals).toEqual(['MAP'])
expect(changeSignal(gauge, 'RPM')).toBe(gauge)
expect(changeSignal(gauge, 'MAP').options).toEqual({ showPeak: false })
const graph = { ...gauge, type: 'GRAPH', signals: ['RPM', 'MAP'], options: { signalRanges: { RPM: { max: 1 }, MAP: { max: 2 } } } }
expect(setGraphSignals(graph, ['MAP']).options.signalRanges).toEqual({ MAP: { max: 2 } })
expect(setGraphSignals(graph, [])).toBe(graph)
expect(setGraphSignals(graph, Array(8).fill(0).map((_, i) => `s${i}`)).signals).toHaveLength(7)
expect(parseOptional('0,8')).toBe(0.8)
expect(parseOptional(' ')).toBeUndefined()
expect(parseOptional('1.2.3')).toBeNull()
expect(validateWidget(gauge, {})).toBeNull()
expect(validateWidget({ ...gauge, options: { min: 7000 } }, {})).toMatch(/mínimo/i)   // máx efetivo de RPM = 7000
expect(validateWidget({ ...gauge, options: { min: 7000 } }, { RPM: { min: 0, max: 9000 } })).toBeNull()
expect(validateWidget({ ...gauge, options: { decimals: 4 } }, {})).toMatch(/casas/i)
expect(validateWidget({ ...gauge, signals: ['Sumiu'], options: {} }, {})).toBeNull()
```

- [x] 1.3 `npm test -- edit options` falha.
- [x] 1.4 Implementar. `validateWidget` usa `widgetRange` (`scale.ts`) por sinal; no gráfico, com `signalRanges[signal]`.
- [x] 1.5 `npm test && npm run build`; commit.

## 2. Operações sobre a lista e saneamento

**Files:** Create `frontend/src/live/dashboard/{collection,sanitize}.ts`, `collection.test.ts`, `sanitize.test.ts`.

**Consumes:** `fits`, `MAX_COLUMNS`, `MAX_ROWS` (1); `MAX_GRAPH_SIGNALS` (1); `canonicalSignalName`.

**Produces:**

```ts
// collection.ts
export type ActiveIds = Partial<Record<Orientation, string>>
export function newId(prefix: string): string   // Date.now + Math.random; sem `crypto.randomUUID` (exige contexto seguro)
export function createDashboard(docs: DashboardDoc[], id: string, name: string, orientation: Orientation): DashboardDoc[]
export function renameDashboard(docs: DashboardDoc[], id: string, name: string): DashboardDoc[]
export function moveDashboard(docs: DashboardDoc[], id: string, delta: 1 | -1): DashboardDoc[]
export function deleteDashboard(docs: DashboardDoc[], active: ActiveIds, id: string): { docs: DashboardDoc[]; active: ActiveIds }
export function saveDashboard(docs: DashboardDoc[], doc: DashboardDoc): DashboardDoc[]  // troca pelo id ou acrescenta
// sanitize.ts
export function sanitizeDashboards(saved: unknown): DashboardDoc[] | null   // null = não é uma lista
```

- [x] 2.1 `collection.test.ts`, com `docs = DEFAULT_DASHBOARDS` e `ids = (list, o) => list.filter(d => d.orientation === o).map(d => d.id)`:

```ts
expect(createDashboard(docs, 'n', '  ', 'PORTRAIT').at(-1)).toMatchObject({ id: 'n', name: 'Painel 1', columns: 2, rows: 3, widgets: [] })
expect(createDashboard(docs, 'n', ' Pista ', 'LANDSCAPE').at(-1)).toMatchObject({ name: 'Pista', columns: 3, rows: 2 })
// com "Painel 1" e "Painel 3" existentes, o próximo em branco é "Painel 2"
expect(renameDashboard(docs, 'valores-p', ' ')).toBe(docs)
expect(ids(moveDashboard(docs, 'graficos-p', -1), 'PORTRAIT')).toEqual(['valores-p', 'graficos-p', 'instrumentos-p'])
expect(ids(moveDashboard(docs, 'graficos-p', -1), 'LANDSCAPE')).toEqual(ids(docs, 'LANDSCAPE'))
expect(moveDashboard(docs, 'valores-p', -1)).toBe(docs)
expect(deleteDashboard(docs, { PORTRAIT: 'valores-p' }, 'valores-p').active.PORTRAIT).toBe('instrumentos-p')
expect(deleteDashboard(docs, { PORTRAIT: 'graficos-p' }, 'graficos-p').active.PORTRAIT).toBe('instrumentos-p')
// apagar o único da orientação deixa active sem a chave; apagar um não ativo não muda o ativo
```

- [x] 2.2 `sanitize.test.ts`: `sanitizeDashboards(null)`, `({})`, `('x')` → `null`; `[]` → `[]`; `DEFAULT_DASHBOARDS` passa sem mudar (`toEqual`). Um caso por regra, cada um mantendo o resto: painel sem `id`/`name`/`orientation` válidos, `columns` 0 ou 9, `rows` 13 ou `id` repetido é descartado; widget de tipo desconhecido, coordenada não inteira, fora da grade, sobreposto (fica o primeiro), sem sinais ou com `id` repetido é descartado; valor com 2 sinais fica com 1; gráfico com 9 fica com 7; `'Turbo Target'` vira `'Boost Target'` (também na chave de `signalRanges`); sinal desconhecido permanece; opção que não é número finito (ou `showPeak` não booleano, `color` não string) some.
- [x] 2.3 Falha, implementar, `npm test && npm run build`; commit.

## 3. Store

**Files:** Modify `frontend/src/store/dashboardStore.ts`, `dashboardStore.test.ts`, `persistence/localStorage.ts`, `live/dashboard/defaults.ts`.

**Consumes:** `collection.ts` e `sanitizeDashboards` (2).

**Produces:**

```ts
// dashboardStore.ts
dashboards: DashboardDoc[] | null                       // null = o usuário nunca mudou nada
export const selectDashboards: (s) => DashboardDoc[]    // s.dashboards ?? DEFAULT_DASHBOARDS
create(name: string, orientation: Orientation): string  // id novo, já ativo
rename(id: string, name: string): void
move(id: string, delta: 1 | -1): void
remove(id: string): void
save(doc: DashboardDoc): boolean                        // false: não gravou; o estado não muda
// localStorage.ts
export function lsSet<T>(key: string, value: T): boolean
// defaults.ts
export function dashboardsFor(orientation: Orientation, docs: DashboardDoc[] = DEFAULT_DASHBOARDS): DashboardDoc[]
```

- [x] 3.1 Testes novos (o mock de `lsSet` passa a devolver `true`; o `beforeEach` zera `dashboards: null`):
  - sem mudança, `selectDashboards` devolve os padrões e o que é gravado não tem a chave `dashboards` (o teste atual continua passando);
  - `create('', 'PORTRAIT')` grava os 6 padrões + 1 e torna o novo ativo;
  - `remove` em todos deixa `[]`, e `hydrate({ dashboards: [] })` mantém `[]` (os padrões não voltam);
  - `hydrate({ dashboards: 'x' })` e `hydrate({})` deixam `null`;
  - com `lsSet` devolvendo `false`, `save(doc)` devolve `false` e `dashboards` não muda.
- [x] 3.2 Falha, implementar, `npm test && npm run build`; commit.

## 4. Rotas, títulos e demonstração da prévia

**Files:** Modify `frontend/src/utils/navigation.ts`, `navigation.test.ts`, `live/dashboard/demo.ts`. Create `live/dashboard/demo.test.ts`.

**Produces:**

```ts
export const MANAGE_PATH = '/telemetria/paineis/gerenciar'
export const editPath = (id: string) => `/telemetria/paineis/editar/${id}`
// demo.ts
export function previewFrame(t: number): DatalogRow     // demoFrame + onda entre min e max dos sinais que faltam
export function createPreviewFeed(now: number): TelemetryFeed   // createFeed(row => row) com 30 s de histórico
```

- [x] 4.1 Testes:

```ts
expect(destinationFor(MANAGE_PATH)).toBe('telemetria')
expect(telemetryScreenFor(MANAGE_PATH)).toBe('paineis')
expect(telemetryScreenFor(editPath('a'))).toBe('paineis')
expect(screenInfo(MANAGE_PATH)).toEqual({ title: 'Editar painéis', back: '/telemetria/paineis' })
expect(screenInfo(editPath('a'))).toEqual({ title: '', back: MANAGE_PATH })   // o editor escreve o nome na barra
for (const def of DISPLAY_SIGNAL_DEFS) expect(Number.isFinite(previewFrame(1234)[def.name])).toBe(true)
```

- [x] 4.2 Falha, implementar, `npm test && npm run build`; commit.

## 5. Lista de painéis e entrada

**Files:** Create `frontend/src/pages/DashboardsPage.tsx`. Modify `App.tsx` (rota), `components/shell/TitleBar.tsx`, `components/ui/Icon.tsx` (`edit`, `up`, `down`), `pages/PaineisPage.tsx`.

**Consumes:** `selectDashboards` e ações (3), `MANAGE_PATH`, `editPath` (4).

- [x] 5.1 `TitleBar`: em `PAINEIS_PATH`, botão `aria-label="Editar painéis"` antes do de tela cheia. Quando `title === ''`, no lugar do `h1` vai `<div id={TITLE_SLOT_ID} className="flex min-w-0 flex-1 items-center" />`; exportar `TITLE_SLOT_ID`.
- [x] 5.2 `DashboardsPage`: grupos "Retrato" e "Paisagem"; por linha, nome (ativo com `aria-current` e marca) e botões "Renomear", "Subir", "Descer" (desabilitados nas pontas), "Apagar" (confirmação), "Editar"; "Novo painel" por grupo com campo de nome, que cria e navega para `editPath(id)`. `location.state.create` (orientação) abre esse campo. `isRestoring` mostra `SessionRestoringSpinner`.
- [x] 5.3 `PaineisPage`: `docs = dashboardsFor(orientation, useDashboardStore(selectDashboards))`; `key` do pager inclui os ids; lista vazia troca o pager por `EmptyState` com "Criar painel" (`navigate(MANAGE_PATH, { state: { create: orientation } })`).
- [x] 5.4 `npm test && npm run build`. No navegador a 360 px: renomear, reordenar e apagar refletem no deslizar e resistem a reload; apagar todos os de retrato mostra "Criar painel". Commit.

## 6. Editor: cópia de trabalho, grade e widgets existentes

**Files:** Create `frontend/src/pages/DashboardEditorPage.tsx`, `features/live/dashboard/editor/{EditorPreview,GridSizeSheet,SizeSheet}.tsx`, `live/dashboard/preview.ts`, `preview.test.ts`. Modify `App.tsx` (rota).

**Consumes:** `edit.ts` (1), `save`/`remove` (3), `createPreviewFeed`, `previewFrame`, `TITLE_SLOT_ID` (4, 5), `DashboardGrid`.

**Produces:**

```ts
// preview.ts — largura/altura da tela na orientação do painel
export function previewRatio(orientation: Orientation, width: number, height: number): number
// EditorPreview
interface Props { doc: DashboardDoc; selected?: string; highlighted?: string[]; onCell(col: number, row: number): void; onWidget(id: string): void }
// passo aberto: location.state.step
export type EditorStep =
  | { kind: 'actions' | 'size' | 'options'; id: string }
  | { kind: 'type' | 'newSize' | 'signal' | 'newOptions'; col: number; row: number }
```

- [x] 6.1 `preview.test.ts`: `previewRatio('PORTRAIT', 800, 400)` = 0.5; `('LANDSCAPE', 400, 800)` = 2; `('LANDSCAPE', 800, 400)` = 2.
- [x] 6.2 `EditorPreview`: caixa na proporção de `previewRatio(doc.orientation, screen.width, screen.height)`, encaixada no espaço; `DashboardGrid` com `createPreviewFeed` (alimentado a cada `DEMO_STEP_MS`, parado com `document.hidden`) e `key={JSON.stringify(doc)}`; por cima, uma grade com as mesmas colunas, linhas e `gap-1`: um botão por célula vazia (`aria-label="Adicionar widget"`) e um por widget, ocupando o retângulo dele.
- [x] 6.3 Página: cópia de trabalho em `useState`, `dirty` = JSON diferente do original. Id inexistente redireciona para `MANAGE_PATH`; espera `isRestoring`. Na barra, por `createPortal`: nome, "Grade", "Apagar", "Salvar". `useBlocker` quando `dirty` e o `pathname` muda, com diálogo "Descartar alterações?"; `beforeunload` quando `dirty`. Salvar ou apagar libera o bloqueio e volta à lista (`navigate(-1)`, ou `replace` para `MANAGE_PATH` quando `location.key === 'default'`); `save` falso mostra toast "Não foi possível salvar" e fica.
- [x] 6.4 Passos: abrir é `navigate(pathname, { state: { step } })`, avançar usa `replace: true`, fechar é `navigate(-1)`; ao montar, um `step` herdado de reload é limpo. `actions`: "Editar tamanho", "Editar widget", "Remover" (com confirmação).
- [x] 6.5 `SizeSheet`: quatro pares −/+ (coluna, linha, largura, altura); botão desabilitado quando `!fits(doc, nudge(rect, f, d), id)`; "Voltar" e "Aplicar". `GridSizeSheet`: pares de colunas e linhas; redução com `blockers` não vazio não muda a grade e passa os ids a `highlighted`.
- [x] 6.6 `npm test && npm run build`. No navegador: mover, redimensionar, remover, mudar a grade, descartar, salvar; voltar do aparelho fecha o passo antes de sair; girar no meio da edição mantém a cópia; editar um painel de paisagem com o celular em pé. Commit.

## 7. Adicionar e configurar widget

**Files:** Create `features/live/dashboard/editor/{TypeSheet,SignalSheet,WidgetOptionsScreen}.tsx`. Modify `pages/DashboardEditorPage.tsx`.

**Consumes:** `options.ts` (1), `EditorStep`, `SizeSheet` (6), `sortSignals`, `DISPLAY_SIGNAL_DEFS`, `SERIES_COLORS`, `seriesColors`, `widgetRange`.

- [x] 7.1 Célula vazia → `type` ("Valor", "Gauge", "Barra", "Gráfico", "Indicador") → `newSize` (`SizeSheet`, "Voltar" descarta) → `signal` (rádio; caixas no gráfico, até 7) → `newOptions`. O widget em construção fica em estado à parte e só entra na cópia com "Aplicar"; qualquer "Voltar", inclusive o do aparelho, descarta.
- [x] 7.2 `WidgetOptionsScreen` em tela cheia, "Voltar" e "Aplicar" no topo dela: tipo (`changeType`), sinal (`changeSignal`/`setGraphSignals`), e os campos da spec "Widget options", cada um com rótulo e `placeholder` do padrão efetivo (mín/máx de `widgetRange(signal, {}, overrides)`; limites "sem limite"; casas "automático"). Gráfico: uma seção por sinal com cor (botões das `SERIES_COLORS`), "Adicionar sinal" e remover (desabilitado no último). Texto digitado fica em rascunho; "Aplicar" usa `parseOptional` e `validateWidget` e mostra o erro sem fechar.
- [x] 7.3 `npm test && npm run build`. No navegador: um widget de cada tipo, salvar, ver nos Painéis com o simulador; mudar "Faixa dos sinais" reflete num widget sem mín/máx. Commit.

## 8. Specs, documentação e verificação

**Files:** Modify `specs/live-roadmap.md`, `CLAUDE.md`, `frontend/CLAUDE.md`.

- [x] 8.1 Roadmap: E6 implementado. Índices: capability `live-dashboard-editing`; `frontend/CLAUDE.md` descreve o editor e os painéis gravados em `miot:dashboards`.
- [x] 8.2 `openspec validate add-live-dashboard-editor`; `npm test && npm run build`; percurso completo a 360 px em retrato e paisagem. Commit. Arquivar a change só depois que o usuário validar no celular.
