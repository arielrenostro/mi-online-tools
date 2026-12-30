# Alarmes (E7): plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** o motorista definir alarmes e ser avisado, na tela e por som, em qualquer tela do app.

**Architecture:** lógica pura em `live/alarms/` (avaliador, limites, resumo, limpeza), testada em vitest; um controlador ligado ao `liveFeed` publica os disparos numa store de execução; uma camada no `AppShell` desenha os cartões; duas telas novas em Telemetria.

**Tech Stack:** React 18, TypeScript, Zustand, react-router 7 (hash), Tailwind, Web Audio, Vitest (ambiente `node`, sem testes de DOM).

**Spec:** `design.md` e `specs/*/spec.md` desta pasta.

## Global Constraints

- Nenhuma dependência nova. Sem arquivo de áudio.
- Operadores `<` `<=` `=` `≠` `>=` `>`; severidades `Warn` e `Crítico`. Alarme novo: ligado, `Warn`, com som, duração 0.
- Permanência mínima 3 s; silêncio 30 s por padrão, 5 a 600; reavaliação a cada 250 ms; lacuna acima de 3000 ms zera.
- Chave `miot:alarms`. Sinais vêm de `signalRegistry` (`DISPLAY_SIGNAL_DEFS`, `canonicalSignalName`).
- Textos da interface em português. Peças de `components/ui/`; confirmações com `components/ui/Dialog`.
- Comandos em `frontend/`: `npm test`, `npm run build`. Os dois passam ao fim de cada tarefa.
- Branch `feat/live-alarms`. `start-dev.sh` tem uma alteração do usuário: nunca incluir em commit.
- A tarefa 1 começa com o commit `docs: propose the live alarms change` desta pasta; cada tarefa termina em um commit só com os arquivos dela.

## Review Focus

- Alarmes gravados corrompidos (operador desconhecido, valor não numérico, sem condições, id repetido): descarta só o inválido (tarefa 1).
- O app volta do segundo plano com um alarme de duração pela metade: a contagem recomeça, sem disparo falso (tarefa 2).
- Teclado brasileiro digita "0,8" no valor da condição: aceita (tarefa 7).
- `localStorage` recusa a escrita: o editor continua aberto e avisa (tarefas 1 e 7).
- Áudio bloqueado depois de um reload com conexão automática: o cartão diz como ativar (tarefas 4 e 6).

---

## 1. Modelo, resumo e armazenamento

**Files:** Create `frontend/src/live/alarms/{model,summary,sanitize}.ts`, `summary.test.ts`, `sanitize.test.ts`, `store/alarmStore.ts`, `alarmStore.test.ts`. Modify `persistence/sessionRestorer.ts` (`restoreAlarms`, no padrão de `restoreDashboards`).

**Produces:**

```ts
// model.ts
export type Operator = '<' | '<=' | '=' | '≠' | '>=' | '>'
export const OPERATORS: readonly Operator[]
export type Severity = 'WARN' | 'CRITICAL'
export interface Condition { signal: string; operator: Operator; value: number }
export interface AlarmDef { id: string; name: string; description: string; enabled: boolean; severity: Severity; sound: boolean; durationSeconds: number; conditions: Condition[] }
// summary.ts
export function summary(alarm: AlarmDef): string   // condições com " e "; decimal com vírgula; " por N s" se N > 0
export function alarmTitle(alarm: AlarmDef): string   // name.trim() || summary(alarm)
// sanitize.ts
export function sanitizeAlarms(saved: unknown): AlarmDef[]
// alarmStore.ts
export const ALARMS_KEY = 'miot:alarms'
export const DEFAULT_SILENCE = 30
useAlarmStore: { alarms: AlarmDef[]; silenceSeconds: number
  save(alarm: AlarmDef): boolean; remove(id: string): boolean; setEnabled(id: string, enabled: boolean): boolean
  setSilenceSeconds(seconds: number): void; hydrate(saved: unknown): void }
```

As ações que devolvem `boolean` gravam antes de aplicar, como `commit` na `dashboardStore`.

- [ ] 1.1 `summary.test.ts`:

```ts
const a = { id: 'a', name: '', description: '', enabled: true, severity: 'WARN', sound: true, durationSeconds: 10,
  conditions: [{ signal: 'Lambda 1', operator: '>', value: 1.2 }] } as AlarmDef
expect(summary(a)).toBe('Lambda 1 > 1,2 por 10 s')
expect(summary({ ...a, durationSeconds: 0, conditions: [{ signal: 'RPM', operator: '>', value: 2000 }, { signal: 'Pressão Óleo', operator: '<', value: 2 }] }))
  .toBe('RPM > 2000 e Pressão Óleo < 2')
expect(alarmTitle({ ...a, name: '  Pobre ' })).toBe('Pobre')
```

- [ ] 1.2 `sanitize.test.ts`: `null`, `{}`, `'x'` → `[]`; um alarme válido passa igual (`toEqual`). Ao lado de um válido, cada um destes é descartado: sem `id`, `id` repetido, sem condições. Condição com operador desconhecido, `value` não finito ou `signal` vazio descarta o alarme inteiro (meia condição mudaria o sentido). `'Turbo Target'` vira `'Boost Target'`. Faltando: `enabled` e `sound` → `true`, `severity` → `'WARN'`, `durationSeconds` (ou negativo) → `0`, textos → `''`.
- [ ] 1.3 `alarmStore.test.ts` (mock de `lsSet` como em `dashboardStore.test.ts`): `save` acrescenta e depois troca pelo id; `setEnabled` muda só o alarme; `remove` tira; `setSilenceSeconds(1000)` → 600, `(1)` → 5, `(NaN)` não muda; `hydrate({ alarms: 'x' })` → `[]` e 30; com `lsSet` falso, `save` devolve `false` e a lista não muda.
- [ ] 1.4 `npm test -- alarm summary sanitize` falha; implementar; `npm test && npm run build`; commit `feat: store the live alarms`.

## 2. Avaliador

**Files:** Create `frontend/src/live/alarms/engine.ts`, `engine.test.ts`.

**Consumes:** `AlarmDef`, `Condition` (1); `DatalogRow`.

**Produces:**

```ts
export const HOLD_MS = 3000, GAP_MS = 3000
export interface ActiveAlarm { alarm: AlarmDef; firedAt: number }
export function matches(condition: Condition, values: DatalogRow): boolean
export interface AlarmEngine {
  /** `values` null: sem dados. Devolve os disparados e não silenciados, do mais urgente ao menos. */
  evaluate(alarms: readonly AlarmDef[], values: DatalogRow | null, t: number): ActiveAlarm[]
  silence(id: string, until: number): void
}
export function createAlarmEngine(): AlarmEngine
```

Regras que os testes não determinam sozinhos: o motor guarda a assinatura (`JSON.stringify`) de cada alarme e zera o estado, silêncio incluído, quando ela muda ou o alarme some ou é desligado; sem dados e lacuna zeram disparos e contagens mas não o silêncio; ao expirar o silêncio de um alarme ainda disparado, `firedAt` passa a ser o instante da expiração.

- [ ] 2.1 `engine.test.ts`. Ajudante `alarm(id, conditions, extra)`; `at(t, values)` chama `evaluate` com os alarmes do caso e devolve os ids. Entre dois instantes com mais de 3000 ms, o teste avalia no meio (`run(from, to, values)` de 250 em 250 ms).
  - `matches`: os seis operadores, na igualdade do limite; `=` com `0.1 + 0.2` contra `0.3` é verdadeiro; sinal ausente é falso, inclusive em `≠`.
  - duas condições: só dispara com as duas.
  - desligado nunca dispara.
  - duração 10 s: `run(0, 9750)` vazio, `10000` dispara; cai em 6000 e volta em 7000 → dispara só em 17000.
  - permanência: dispara em 0, falso em 1000 → presente em 2999, ausente em 3000; volta a ser verdadeiro em 2000 → presente até 4999.
  - `values` null com alarme disparado → `[]` na hora; e a contagem de duração recomeça.
  - lacuna: duração 10 s, avaliações em 0 e depois em 20000 → não dispara; dispara em 30000.
  - urgência: `CRITICAL` antes de `WARN`; mesma severidade, o que disparou primeiro.
  - silêncio: `silence('a', 30000)` some com `a` e mantém `b`; segue sumido se parar e voltar antes de 30000; em 30000, verdadeiro, volta com `firedAt` 30000.
  - editar ou desligar o alarme limpa silêncio, contagem e permanência.
- [ ] 2.2 Falha, implementar, `npm test && npm run build`; commit `feat: evaluate the live alarms`.

## 3. Limites vindos de alarmes

**Files:** Create `frontend/src/live/alarms/limits.ts`, `limits.test.ts`. Modify `live/dashboard/feed.ts`, `feed.test.ts`, `reading.ts`, `reading.test.ts`, `features/live/dashboard/editor/EditorPreview.tsx`, `WidgetOptionsScreen.tsx`. Os widgets não mudam; o showcase fica sem limites porque ninguém os põe no feed dele.

**Produces:**

```ts
// limits.ts
export type SignalLimits = Readonly<Record<string, { low?: number; high?: number }>>
export function alarmLimits(alarms: readonly AlarmDef[]): SignalLimits
// feed.ts, em TelemetryFeed
setLimits(limits: SignalLimits): void   // notifica; `clear()` não apaga
limits(): SignalLimits                  // {} no início
```

- [ ] 3.1 Testes:

```ts
const one = (id, operator, value, extra = {}) => alarm(id, [{ signal: 'CLT', operator, value }], extra)
expect(alarmLimits([one('a', '>', 110), one('b', '>=', 100), one('c', '<', 40), one('d', '<=', 50)])).toEqual({ CLT: { high: 100, low: 50 } })
expect(alarmLimits([one('a', '=', 1), one('b', '≠', 1), one('c', '>', 1, { enabled: false })])).toEqual({})
expect(alarmLimits([alarm('a', [{ signal: 'RPM', operator: '>', value: 1 }, { signal: 'CLT', operator: '>', value: 1 }])])).toEqual({})
// feed: setLimits notifica e sobrevive a clear()
// reading: com feed.setLimits({ RPM: { high: 6000 } }) e RPM 6000, GAUGE sem redlineMax fica 'alarm' e zones.highStart é a fração de 6000;
// com options.redlineMax 6500 vale 6500; o INDICATOR continua 'normal'; sem valor, zones.highStart continua presente
```

- [ ] 3.2 Falha, implementar. Em `readWidget`: `options.redlineMin ?? feed.limits()[signal]?.low`, idem alto.
- [ ] 3.3 `EditorPreview`: `feed.setLimits(alarmLimits(useAlarmStore.getState().alarms))` ao criar o feed. `WidgetOptionsScreen.hint`: nos campos `redlineMin`/`redlineMax`, `do alarme: <valor com vírgula>` quando houver, senão `sem limite`.
- [ ] 3.4 `npm test && npm run build`; commit `feat: draw the alarm limits on the dashboards`.

## 4. Som

**Files:** Create `frontend/src/live/alarms/sound.ts`, `sound.test.ts`.

**Produces:**

```ts
export const PATTERNS: Record<Severity, { beeps: number; frequency: number }>   // WARN { 2, 880 }, CRITICAL { 4, 1200 }
export interface AlarmSound {
  /** `null` cala. A mesma chave não reinicia o ciclo; outra corta e começa já. */
  play(next: { key: string; severity: Severity } | null): void
  unlock(): void      // cria/retoma o AudioContext; chamado no primeiro toque e ao voltar ao primeiro plano
  blocked(): boolean  // há o que tocar e o contexto não está 'running'
}
export function createAlarmSound(makeContext?: () => AudioContext): AlarmSound
```

Bipe de 0,12 s, 0,08 s entre bipes, 1 s de pausa entre ciclos (`setInterval`). `play(null)` e a troca param os osciladores já agendados. O contexto só é criado em `unlock` ou `play`; sem Web Audio, nada lança e `blocked()` é `true`. Ao criar, se houver `navigator.audioSession`, `type = 'transient'` (mistura com música).

- [ ] 4.1 `sound.test.ts`, com contexto falso que conta `createOscillator().start/stop` e `vi.useFakeTimers()`: `WARN` agenda 2 bipes e, após um ciclo (1400 ms), mais 2; `CRITICAL` agenda 4; repetir `play` com a mesma chave não agenda nada; trocar a chave chama `stop` nos anteriores e agenda na hora; `play(null)` para e não agenda mais; contexto `suspended` → `blocked()` `true` com algo a tocar, `false` após `play(null)`; `unlock` chama `resume`; `makeContext` que lança → `play` não lança.
- [ ] 4.2 Falha, implementar, `npm test && npm run build`; commit `feat: generate the alarm sound`.

## 5. Controlador

**Files:** Create `frontend/src/store/alarmRuntimeStore.ts`, `live/alarms/controller.ts`, `controller.test.ts`.

**Consumes:** `createAlarmEngine` (2), `alarmLimits` e `feed.setLimits` (3), `AlarmSound` (4).

**Produces:**

```ts
// alarmRuntimeStore.ts — só em memória
useAlarmRuntimeStore: { active: ActiveAlarm[]; soundBlocked: boolean }
// controller.ts
export function createAlarmController(deps: {
  alarms(): readonly AlarmDef[]; silenceMs(): number; live(): boolean; now(): number
  feed: TelemetryFeed; sound: AlarmSound
  publish(state: { active: ActiveAlarm[]; soundBlocked: boolean }): void
}): { tick(): void; silence(id: string): void; start(): () => void }
```

`tick`: avalia `live() ? feed.values() : null`; `setFlags` com os sinais das condições dos ativos, só quando diferirem de `feed.flags()` (o próprio `setFlags` notifica e chama `tick` de novo); `setLimits` só quando a referência de `alarms()` muda; `sound.play` com o primeiro ativo que tem som; `publish` só quando ids, `firedAt`, alarme ou `soundBlocked` mudam. `start`: tica já, a cada 250 ms e a cada aviso do feed; devolve a limpeza (que cala o som).

- [ ] 5.1 `controller.test.ts`, com `createFeed(row => row)`, som falso e relógio manual:
  - frame que satisfaz publica o alarme, marca os sinais das duas condições e toca;
  - `live()` falso publica `[]`, sem marcas, `play(null)`;
  - alarme sem som aparece mas `play` recebe o próximo com som;
  - `silence` publica sem ele, tira as marcas na hora e a faixa (`feed.limits()`) continua;
  - `publish` não é repetido por frames sem mudança;
  - `start()` seguido da limpeza não deixa timer (`vi.getTimerCount() === 0`).
- [ ] 5.2 Falha, implementar, `npm test && npm run build`; commit `feat: drive the alarms from live data`.

## 6. Cartões sobre qualquer tela

**Files:** Create `frontend/src/features/live/alarms/{AlarmHost,SeverityIcon}.tsx`. Modify `components/shell/AppShell.tsx`, `components/ui/Icon.tsx` (`warning`: triângulo; `alarm`: sino; `alert` já existe).

**Consumes:** controlador e store (5), `alarmTitle` (1), `now` de `live/dashboard/clock`, `liveFeed`, `useTelemetryStore` (`phase === 'streaming' && !noData`).

**Produces:** `export function SeverityIcon({ severity, className }: { severity: Severity; className?: string })` — `WARN` âmbar (`text-warning`) com `warning`, `CRITICAL` (`text-danger`) com `alert`.

- [ ] 6.1 `AlarmHost`: instancia o controlador uma vez e o inicia em `useEffect`; qualquer gesto (`bindUnlock`, captura no `document`) chama `sound.unlock()`; `visibilitychange` para visível chama `unlock` e `tick`. Cartões com `role="alert"`, texto grande (`text-lg`), descrição senão `alarmTitle`, fundo na cor da severidade, "Silenciar" com alvo de 48 px, e "Toque para ativar o som" quando `soundBlocked` e o alarme tem som. Sem ativos, renderiza `null`.
- [ ] 6.2 `AppShell`: `<AlarmHost />` logo após a barra de título (ou o enchimento da tela cheia), dentro de um `div` `relative z-[80] h-0`; a pilha é `absolute inset-x-0 top-0 max-h-[75dvh] overflow-auto`, sem bloquear toques fora dos cartões (`pointer-events-none` na pilha, `auto` no cartão). z-80 fica acima de diálogos (50) e toasts (60) e abaixo da atualização (90).
- [ ] 6.3 `npm test && npm run build`; commit `feat: show the triggered alarms on every screen`.

## 7. Telas, navegação e ajuste

**Files:** Create `frontend/src/pages/{AlarmsPage,AlarmEditorPage}.tsx`, `features/settings/AlarmPanel.tsx`, `live/alarms/draft.ts`, `draft.test.ts`. Modify `App.tsx`, `utils/navigation.ts`, `navigation.test.ts`, `types/ui.ts` (`TelemetryScreen` ganha `'alarmes'`), `pages/TelemetryPage.tsx`, `pages/SettingsPage.tsx`.

**Consumes:** `useAlarmStore`, `alarmTitle` (1), `SeverityIcon` (6), `parseOptional` de `live/dashboard/options`, `newId` de `live/dashboard/collection`, `Switch`, `Dialog`.

**Produces:**

```ts
// navigation.ts
export const ALARMS_PATH = '/telemetria/alarmes'
export const alarmPath = (id: string) => `${ALARMS_PATH}/editar/${id}`
export const NEW_ALARM = 'novo'
// draft.ts — o que o editor digita
export interface ConditionDraft { signal: string; operator: Operator; value: string }
export interface AlarmDraft { name: string; description: string; enabled: boolean; severity: Severity; sound: boolean; duration: string; conditions: ConditionDraft[] }
export function toDraft(alarm?: AlarmDef): AlarmDraft   // sem alarme: padrões e uma condição { signal: '', operator: '>', value: '' }
export function fromDraft(draft: AlarmDraft, id: string): AlarmDef | string   // string = mensagem de erro
```

- [ ] 7.1 Testes:

```ts
const d = toDraft()
expect(d).toMatchObject({ enabled: true, severity: 'WARN', sound: true, duration: '0', conditions: [{ signal: '', operator: '>', value: '' }] })
expect(fromDraft(d, 'a')).toMatch(/condição/i)
const ok = { ...d, conditions: [{ signal: 'Lambda 1', operator: '>', value: '0,8' }] }
expect(fromDraft(ok, 'a')).toMatchObject({ id: 'a', durationSeconds: 0, conditions: [{ value: 0.8 }] })
expect(fromDraft({ ...ok, duration: '' }, 'a')).toMatchObject({ durationSeconds: 0 })
expect(fromDraft({ ...ok, duration: '-1' }, 'a')).toMatch(/duração/i)
expect(fromDraft({ ...ok, conditions: [] }, 'a')).toMatch(/condição/i)
expect(destinationFor(alarmPath('a'))).toBe('telemetria')
expect(telemetryScreenFor(ALARMS_PATH)).toBe('alarmes')
expect(telemetryScreenFor(alarmPath('a'))).toBe('alarmes')
expect(screenInfo(ALARMS_PATH)).toEqual({ title: 'Alarmes', back: '/telemetria' })
expect(screenInfo(alarmPath('a'))).toEqual({ title: 'Alarme', back: ALARMS_PATH })
```

- [ ] 7.2 Falha, implementar `draft.ts` e a navegação.
- [ ] 7.3 Rotas e quarto cartão: `icon="alarm"`, título "Alarmes", descrição "Avisos na tela e por som".
- [ ] 7.4 `AlarmsPage`: ordem de criação; linha com `SeverityIcon`, `alarmTitle`, `Switch` (`setEnabled`), "Apagar" com confirmação; tocar na linha abre o editor; "Novo alarme"; vazia usa `EmptyState`. Espera `isRestoring`.
- [ ] 7.5 `AlarmEditorPage`: nome, descrição, "Ligado", severidade (`Warn`/`Crítico`), "Tocar som", "Duração mínima (s)", condições (sinal de `DISPLAY_SIGNAL_DEFS`, operador, valor com a unidade ao lado, remover, "Adicionar condição"), "Salvar" e "Descartar". Título da tela: `alarmTitle` do salvo, ou "Alarme". Bloqueio de saída, `beforeunload`, espera da restauração, id inexistente e volta à lista como em `DashboardEditorPage`; `fromDraft` com erro ou `save` falso ficam na tela e avisam.
- [ ] 7.6 `AlarmPanel` em Ajustes, no padrão de `GraphWindowPanel`: seção "Alarmes", campo "Silenciar por", sufixo "s (5 a 600)".
- [ ] 7.7 `npm test && npm run build`. No navegador a 360 px, com o simulador: criar um alarme que dispare, ver o cartão em Painéis, Mapas, Ajustes e em tela cheia; silenciar e ver voltar; faixa no gauge; editar, descartar, apagar; reload preserva. Commit `feat: add the alarm screens`.

## 8. Specs, documentação e verificação

**Files:** Modify `specs/live-roadmap.md`, `CLAUDE.md`, `frontend/CLAUDE.md`, `openspec/specs/{app-shell,app-settings,session-persistence,live-dashboard,live-dashboard-editing}/spec.md` conforme os deltas; create `openspec/specs/live-alarms/spec.md`.

- [ ] 8.1 Aplicar os deltas com `openspec-sync-specs`. Roadmap: E7 implementado, a validar. Índice do `CLAUDE.md`: capability `live-alarms`. `frontend/CLAUDE.md`: avaliador, camada de avisos e `miot:alarms`.
- [ ] 8.2 `openspec validate add-live-alarms`; `npm test && npm run build`; commit `docs: describe the live alarms`.
- [ ] 8.3 Usuário valida no iPhone e no Android: som, som com a chave de silencioso, música e navegação continuando, "Toque para ativar o som" após reload. Arquivar a change só depois.
