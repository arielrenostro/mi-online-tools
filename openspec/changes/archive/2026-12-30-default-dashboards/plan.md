# Painéis padrão — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (recommended) or superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Trocar os três painéis padrão por cinco (Rua, Monitor, Acerto, Turbo, Saúde) em retrato e paisagem.

**Architecture:** Só muda `defaults.ts`, que passa a aceitar widgets com spans e limites. Sanitização não muda. (Depois do plano entrou o "Restaurar padrão" no store e na lista de painéis; ver o design.)

**Tech Stack:** TypeScript, Vitest.

**Spec:** `openspec/changes/default-dashboards/design.md` (as tabelas dele são a fonte dos layouts).

## Global Constraints
- Retrato 2 colunas × 6 linhas; paisagem 4 × 3; todo painel preenche as 12 células.
- Ordem: Rua, Monitor, Acerto, Turbo, Saúde. Ids: `rua`, `monitor`, `acerto`, `turbo`, `saude` + `-p` / `-l`; ids de widget `${id}-${i}`.
- Limites (`redlineMin`/`redlineMax`) em NUMERIC, GAUGE e BAR, nunca em GRAPH: CLT máx 105 · IAT máx 60 · Pressão Óleo mín 1 · Batt Volt. mín 12 e máx 15 · Inj. Utiliz. máx 85.
- Todo widget com `showPeak: true`.
- Sem migração e sem subir `schemaVersion`.
- Specs mudam na mesma alteração que o código (CLAUDE.md).

## Review Focus
- Nome de sinal errado (widget fica "--" para sempre): todo sinal existe em `SIGNAL_MAP`.
- Spans que se sobrepõem, saem da grade ou deixam buraco: as 12 células cobertas uma única vez.
- Limite fora da faixa de exibição do sinal (zona invisível): `min ≤ redline ≤ max`.
- Retrato e paisagem divergindo: mesmos widgets (tipo + sinais) nas duas orientações.
- Painel ativo salvo com id antigo: abre o primeiro (já coberto por `activeIndex`, ajustar o teste).

---

### Task 1: Cinco painéis padrão

**Files:**
- Modify: `frontend/src/live/dashboard/defaults.ts`
- Modify: `openspec/specs/live-dashboard/spec.md` (requisito "Default dashboards")
- Test: `frontend/src/live/dashboard/defaults.test.ts`, `collection.test.ts`, `frontend/src/store/dashboardStore.test.ts`

**Interfaces:**
- Produces: `DEFAULT_DASHBOARDS: DashboardDoc[]` (10 itens, os 5 de retrato e depois os 5 de paisagem). `dashboardsFor` e `activeIndex` não mudam.

- [ ] **Step 1: Reescrever `defaults.test.ts`** (manter o `describe` e o import; acrescentar `SIGNAL_MAP` de `@/signals/signalRegistry`)

```ts
const NAMES = ['rua', 'monitor', 'acerto', 'turbo', 'saude']
const widgets = (id: string) => DEFAULT_DASHBOARDS.find(d => d.id === id)!.widgets
const signature = (id: string) => widgets(id).map(w =>
  `${w.type[0]}:${w.signals.join('+')}${w.colSpan * w.rowSpan > 1 ? ` ${w.colSpan}x${w.rowSpan}` : ''}`)

it('cinco por orientação, na ordem e com as grades', () => {
  for (const [orientation, s, grid] of [['PORTRAIT', 'p', [2, 6]], ['LANDSCAPE', 'l', [4, 3]]] as const) {
    const docs = dashboardsFor(orientation)
    expect(docs.map(d => d.id)).toEqual(NAMES.map(n => `${n}-${s}`))
    expect(docs.map(d => d.name)).toEqual(['Rua', 'Monitor', 'Acerto', 'Turbo', 'Saúde'])
    for (const d of docs) expect([d.columns, d.rows]).toEqual(grid)
  }
})

it('os widgets de cada painel em retrato', () => {
  expect(signature('rua-p')).toEqual(['B:RPM 2x1', 'G:MAP', 'G:Boost', 'N:CLT', 'N:IAT', 'G:Lambda 1', 'G:Lambda Target', 'N:Lambda Corr', 'N:Inj. Utiliz.', 'G:Pressão Óleo', 'N:Batt Volt.'])
  expect(signature('monitor-p')).toEqual(['N:RPM', 'G:CLT', 'G:Pressão Óleo', 'G:IAT', 'G:Boost+Boost Target+MAP 2x2', 'G:Lambda 1+Lambda Target+Lambda Corr 2x2'])
  expect(signature('acerto-p')).toEqual(['N:Lambda 1', 'N:Lambda Target', 'N:Delta Lambda 1 Target', 'N:Lambda Corr', 'I:Lambda Loop', 'N:VE', 'G:Lambda 1+Lambda Target 2x2', 'G:RPM+MAP 2x1'])
  expect(signature('turbo-p')).toEqual(['G:Boost 1x2', 'N:Boost Target', 'N:Delta Boost Target', 'N:RPM', 'N:Pedal', 'N:Ign. Adv.', 'N:Knock', 'G:Boost+Boost Target 2x2'])
  expect(signature('saude-p')).toEqual(['B:CLT', 'B:IAT', 'B:Pressão Óleo', 'N:Batt Volt.', 'B:Inj. Utiliz.', 'N:Inj. Efetivo', 'N:Knock', 'N:Lambda 1', 'G:RPM+Pressão Óleo 2x1', 'G:CLT+IAT 2x1'])
})

it('paisagem tem os mesmos widgets, com as larguras próprias', () => {
  const plain = (id: string) => widgets(id).map(w => `${w.type}:${w.signals.join('+')}`).sort()
  for (const n of NAMES) expect(plain(`${n}-l`)).toEqual(plain(`${n}-p`))
  expect(signature('acerto-l').slice(6)).toEqual(['G:Lambda 1+Lambda Target 4x1', 'G:RPM+MAP 2x1'])
  expect(widgets('acerto-l')[6]).toMatchObject({ col: 0, row: 2 })
  expect(widgets('acerto-l')[7]).toMatchObject({ col: 2, row: 1 })
  expect(signature('turbo-l')).toEqual(['G:Boost 1x2', 'N:Boost Target', 'N:RPM', 'N:Ign. Adv.', 'N:Delta Boost Target', 'N:Pedal', 'N:Knock', 'G:Boost+Boost Target 4x1'])
})
```

```ts
it('cada painel cobre as 12 células uma única vez', () => {
  for (const d of DEFAULT_DASHBOARDS) {
    const cells = d.widgets.flatMap(w => Array.from({ length: w.colSpan * w.rowSpan }, (_, i) => {
      const col = w.col + (i % w.colSpan), row = w.row + Math.floor(i / w.colSpan)
      expect(col).toBeLessThan(d.columns)
      expect(row).toBeLessThan(d.rows)
      return `${col},${row}`
    }))
    expect(cells).toHaveLength(12)
    expect(new Set(cells).size).toBe(12)
  }
})

it('sinais existem, com picos e os limites combinados', () => {
  const LIMITS: Record<string, object> = {
    'CLT': { redlineMax: 105 }, 'IAT': { redlineMax: 60 }, 'Pressão Óleo': { redlineMin: 1 },
    'Batt Volt.': { redlineMin: 12, redlineMax: 15 }, 'Inj. Utiliz.': { redlineMax: 85 },
  }
  for (const w of DEFAULT_DASHBOARDS.flatMap(d => d.widgets)) {
    for (const s of w.signals) expect(SIGNAL_MAP.has(s), s).toBe(true)
    const limits = w.type === 'GRAPH' ? {} : LIMITS[w.signals[0]] ?? {}
    expect(w.options).toEqual({ showPeak: true, ...limits })
    for (const v of Object.values(limits)) {
      const def = SIGNAL_MAP.get(w.signals[0])!
      expect(v).toBeGreaterThanOrEqual(def.min)
      expect(v).toBeLessThanOrEqual(def.max)
    }
  }
})

it('id desconhecido abre o primeiro', () => {
  expect(activeIndex(dashboardsFor('PORTRAIT'), 'acerto-p')).toBe(2)
  expect(activeIndex(dashboardsFor('PORTRAIT'), 'graficos-p')).toBe(0)
  expect(activeIndex(dashboardsFor('PORTRAIT'), undefined)).toBe(0)
})
```

- [ ] **Step 2:** `cd frontend && npx vitest run src/live/dashboard/defaults.test.ts` → FAIL.

- [ ] **Step 3: Implementar em `defaults.ts`**
  - `type Cell = [type: WidgetType, signals: string, colSpan?: number, rowSpan?: number]`, sinais de gráfico separados por `|` (nenhum nome usa `|`).
  - `dashboard(id, name, orientation, cells)`: grade pela orientação (2×6 / 4×3); cada widget, na ordem da lista, vai para a primeira célula livre (linha a linha) em que o seu retângulo cabe; é isso que põe o RPM+MAP do Acerto em paisagem na linha 2, antes do gráfico lambda 4×1.
  - Limites numa constante `LIMITS: Record<string, Pick<WidgetOptions, 'redlineMin' | 'redlineMax'>>`, aplicada a todo widget que não é GRAPH.
  - Listas de células: retrato e paisagem com os mesmos widgets e a mesma ordem, mudando os spans; só o Turbo em paisagem tem ordem própria (tabelas do design).

- [ ] **Step 4: Ajustar os testes que usam os ids antigos**
  - `collection.test.ts`: `valores-p`→`rua-p`, `instrumentos-p`→`monitor-p`, `graficos-p`→`acerto-p`. Mover `acerto-p` -1 resulta em `['rua-p','acerto-p','monitor-p','turbo-p','saude-p']`. Apagar `acerto-p` ativo agora passa para `turbo-p`; acrescentar o caso do último (`saude-p` → `turbo-p`).
  - `dashboardStore.test.ts`: mesmos ids (`valores-l`→`rua-l`); após `create`, 11 painéis; após `rename('rua-p', 'X')` e `move('rua-p', 1)`, os dois primeiros nomes são `['Monitor', 'X']`.

- [ ] **Step 5:** `cd frontend && npm test && npx tsc --noEmit` → tudo passa.

- [ ] **Step 6: Atualizar a spec** `live-dashboard`: o requisito "Default dashboards" passa a descrever os cinco painéis, grades, widgets e limites do design; cenários: "First visit" mostra "Rua"; "Grids and widgets" com 2×6 e 4×3, picos ligados e os limites. No cenário "Deleted default", trocar "Gráficos" por "Saúde".

- [ ] **Step 7: Conferir no app** (`npm run dev`, armazenamento limpo, simulador): os cinco painéis em retrato e paisagem, sem texto cortado.

- [ ] **Step 8: Commit** (só se o usuário pedir; criar branch antes; não incluir `start-dev.sh`): `feat: replace the default dashboards with five by use`
