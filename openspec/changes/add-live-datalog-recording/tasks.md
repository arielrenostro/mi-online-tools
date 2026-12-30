# Gravação de datalog (E5): plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** gravar o datalog ao vivo no aparelho e listar, abrir, exportar e excluir as gravações.

**Architecture:** lógica pura em `frontend/src/live/recording/`, com o armazenamento atrás de uma
interface (testada com um dublê em memória); IndexedDB, store e telas são finos por cima.

**Tech Stack:** React 18, TypeScript, Zustand, idb, Tailwind, Vitest (`node`, sem DOM).

**Spec:** `design.md` e `specs/*/spec.md` desta pasta.

## Global Constraints

- Nenhuma dependência nova. Textos da interface em português.
- Linha: `<unix_ms>;;<#D01>;<#D02>`; cabeçalho igual ao `DatalogCsv.HEADER` de
  `/home/ariel/Projetos/mi-dashboard-android/app/src/main/java/com/midashboard/datalog/DatalogCsv.kt`.
- Nome: `master_android_log_file_{yyyyMMdd}_{HHmmss}.csv`; simulador: `_simulador` antes de `.csv`.
- Automático desligado por padrão. Gravação em disco a cada 1000 ms.
- Componentes e tokens do `design-system`.
- Branch `feat/live-datalog-recording`; cada tarefa termina em um commit só com os arquivos dela.
- Em `frontend/`, `npm test` e `npm run build` passam ao fim de cada tarefa.

## Review Focus

- Queda no meio do par: um `#D01` de antes da queda não casa com o `#D02` de depois (tarefa 1).
- Iniciar e parar, ou parar duas vezes, com uma escrita em andamento: nada duplicado nem perdido (tarefa 1).
- Duas abas: a recuperação não fecha a gravação que a outra aba está fazendo (tarefa 2).
- Relógio do aparelho ajustado no meio: a duração nunca fica negativa (tarefa 1).
- Compartilhar recusado por demora: o segundo toque exporta sem montar de novo (tarefa 4).

---

## Task 1: Formato e gravador

**Files:** criar `frontend/src/live/recording/{csv.ts,recorder.ts}` e `{csv,recorder}.test.ts`.

**Produces:**

```ts
// csv.ts
export const CSV_HEADER: string
export function recordingFileName(startedAt: number, simulated: boolean, taken: string[]): string
export function createFramePairer(): { push(line: string, at: number): string | null; reset(): void }

// recorder.ts
export interface RecordingMeta {
  id: string; filename: string; startedAt: number
  durationMs: number; bytes: number; rows: number; chunks: number; closed: boolean
}
export interface RecordingStorage {
  list(): Promise<RecordingMeta[]>
  append(meta: RecordingMeta, chunk: string): Promise<void>  // bloco seq = meta.chunks - 1, com o registro
  save(meta: RecordingMeta): Promise<void>
  readChunks(id: string): Promise<string[]>                  // em ordem
  remove(id: string): Promise<void>
}
export type RecorderState = 'idle' | 'recording' | 'paused'
export interface RecorderSnapshot {
  state: RecorderState; activeId: string | null; durationMs: number; bytes: number; error: 'save' | null
}
export function createRecorder(deps: {
  storage: RecordingStorage
  onChange(s: RecorderSnapshot): void
  onStored(): void                  // a lista mudou
}): {
  start(opts: { at: number; simulated: boolean }): void
  pause(): void; resume(): void
  stop(): Promise<void>
  frame(line: string, at: number): void   // só linhas que `decodeFrame` aceitou
  gap(): void                             // conversa interrompida: descarta o #D01 pendente
  flush(): Promise<void>
}
export const FLUSH_MS = 1000
export const MAX_ROW_GAP_MS = 3000
```

- [x] 1.1 Testes de `csv.ts`: `CSV_HEADER` tem 36 campos e começa em `Timestamp;Event;Mess 1;RPM`;
  `push(d01)` devolve `null` e o `push(d02, 1788734402366)` seguinte devolve
  `1788734402366;;${d01};${d02}`; `#D02` sem `#D01`, segundo `#D02` seguido e par após `reset()`
  devolvem `null`; dois `#D01` seguidos usam o último; nome para 29/12/2026 18:42:05 local é
  `master_android_log_file_20261229_184205.csv`, com `_simulador` quando simulado e `_1`, `_2` se
  já existir.
- [x] 1.2 Teste de ida e volta: `CSV_HEADER` + linhas pareadas de `live/simulator/demoLog.csv`
  passam por `parseDatalogText` sem linha perdida.
- [x] 1.3 Testes de `recorder.ts` (armazenamento em memória, `vi.useFakeTimers`):
  nada gravado antes de `FLUSH_MS`; depois, 1 bloco e `rows`/`bytes` certos (`bytes` inclui o
  cabeçalho); arquivo remontado = cabeçalho + linhas, cada uma terminada em `\n`; pausa não grava
  linha nem soma duração; intervalo maior que `MAX_ROW_GAP_MS` ou negativo não soma duração;
  `gap()` descarta o par; `stop()` antes da primeira linha não cria registro; `stop()` fecha
  (`closed: true`) com o que faltava; `stop()` duas vezes e `stop()` com `append` pendente não
  duplicam; `start` durante uma gravação não faz nada; `append` rejeitado leva a `idle` com
  `error: 'save'` e mantém o já salvo.
- [x] 1.4 Implementar. As escritas entram numa fila de promessas; o nome é escolhido na primeira
  escrita, com `storage.list()`; o `id` é `crypto.randomUUID()`.
- [x] 1.5 `npm test`, `npm run build`, commit `feat: record the live datalog frames`.

## Task 2: Armazenamento e ligação com a conexão

**Files:** criar `frontend/src/persistence/recordingPersistence.ts`,
`frontend/src/store/recordingStore.ts` (+ teste); modificar `persistence/db.ts`, `db.test.ts`,
`persistence/sessionRestorer.ts` (+ teste), `live/master/session.ts` (+ teste), `store/liveStore.ts`.

**Consumes:** tarefa 1. **Produces:**

```ts
// recordingPersistence.ts
export const recordingStorage: RecordingStorage
export async function recoverRecordings(): Promise<void>   // fecha as `closed: false` sem dono

// session.ts: MasterSessionHandlers
onFrame(values: DatalogRow, line: string): void

// recordingStore.ts
export const useRecordingStore: RecorderSnapshot & {
  auto: boolean                    // localStorage `miot:recording` = { auto }
  list: RecordingMeta[]
  setAuto(on: boolean): void
  start(): void; pause(): void; resume(): void; stop(): void
  refresh(): Promise<void>
  remove(id: string): Promise<void>
  onFrame(line: string, simulated: boolean): void   // grava; inicia sozinho se `auto`
  onGap(): void
  onVoluntaryEnd(): void           // para e libera o automático de novo
}
```

- [x] 2.1 `db.ts`: `DB_VERSION = 5`; stores `recordings` (`keyPath: 'id'`) e `recording-chunks`
  (`keyPath: ['recordingId', 'seq']`). Teste em `db.test.ts`: de 4 para 5 cria só as duas.
- [x] 2.2 `recordingPersistence.ts`: `append` grava bloco e registro na mesma transação; `remove`
  apaga os dois. Cada gravação aberta segura o Web Lock `miot:recording:<id>`;
  `recoverRecordings` só fecha a que conseguir o lock com `ifAvailable` (sem `navigator.locks`,
  fecha todas) e nunca a `activeId`.
- [x] 2.3 `sessionRestorer.ts`: chamar `recoverRecordings` e `refresh` em `restoreSession`; falha
  não impede o resto (teste).
- [x] 2.4 `session.ts`: passar a linha a `onFrame` (teste existente ajustado).
- [x] 2.5 Testes do store (armazenamento dublê): com `auto`, o primeiro quadro inicia; sem `auto`,
  não; depois de `stop()` o automático não volta até `onVoluntaryEnd()`; `onVoluntaryEnd` fecha
  gravação pausada; `auto` sobrevive a recriar o store e valor salvo inválido vira `false`.
- [x] 2.6 Implementar o store. Em `start`, pedir `navigator.storage?.persist?.()`. Chamar `flush`
  em `visibilitychange` para `hidden` e em `pagehide`.
- [x] 2.7 `liveStore.ts`: `onFrame` com `phase === 'streaming'` chama
  `useRecordingStore.getState().onFrame(line, simulating)`; status fora de `streaming` ou `noData`
  chama `onGap`; `disconnect`, `forget`, `cancel` e `use()` (simulador) chamam `onVoluntaryEnd`.
  Atenção: `use()` roda na criação do store, antes de `set({ simulating })`.
- [x] 2.8 `npm test`, `npm run build`, commit `feat: keep recordings and follow the live connection`.

## Task 3: Controles na área ao vivo

**Files:** criar `frontend/src/live/recording/view.ts` (+ teste),
`features/live/{RecordingCard,RecordingBar}.tsx`, `features/settings/RecordingPanel.tsx`; modificar
`pages/{EcuPage,PaineisPage,SettingsPage}.tsx`.

**Produces:**

```ts
export function formatElapsed(ms: number): string   // 'mm:ss', ou 'h:mm:ss'
export function formatSize(bytes: number): string   // '2,1 MB' (1 MB = 1048576)
export function recordingView(i: { state: RecorderState; ready: boolean; auto: boolean; error: 'save' | null }): {
  actions: Array<'start' | 'pause' | 'resume' | 'stop'>
  message: string | null
}
```

- [x] 3.1 Testes: parada e pronta → `['start']`; gravando → `['pause','stop']`; pausada →
  `['resume','stop']`, mesmo sem ECU; parada sem ECU → sem ações e "Conecte na ECU para gravar.",
  ou "A gravação começa sozinha quando a ECU conectar." com `auto`; `error` →
  "Não foi possível salvar a gravação: verifique o espaço do aparelho."; `formatElapsed(3723000)` →
  `1:02:03`; `formatSize(2202010)` → `2,1 MB`.
- [x] 3.2 Implementar `view.ts` e os componentes. `ready` é
  `phase === 'streaming' && !noData`. Botões: Gravar, Pausar, Retomar, Parar.
- [x] 3.3 `RecordingCard` na `EcuPage` logo abaixo do `StateCard`; `RecordingBar` na `PaineisPage`
  como linha `flex-shrink-0` acima da grade (inclusive em tela cheia), ausente quando não há
  gravação nem ECU pronta; `RecordingPanel` ("Gravação", `Switch` "Gravar Datalog
  automaticamente") na `SettingsPage`.
- [x] 3.4 Conferir no navegador com o simulador, em 360×800 e 800×360: gravar, pausar, retomar,
  parar, tela cheia, automático, desconectar gravando e recarregar gravando.
- [x] 3.5 `npm test`, `npm run build`, commit `feat: add the recording controls`.

## Task 4: Lista na aba Logs e specs

**Files:** criar `frontend/src/utils/shareFile.ts` (+ teste),
`features/datalog/RecordingList.tsx`; modificar `features/datalog/LogsTab.tsx`, specs e docs.

**Produces:**

```ts
export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled' | 'retry'
export async function shareFile(file: File, env?: {
  navigator: Pick<Navigator, 'share' | 'canShare'>; download(file: File): void
}): Promise<ShareOutcome>
```

- [x] 4.1 Testes: `canShare` verdadeiro → `shared`; sem `share`/`canShare` falso → `downloaded`;
  `AbortError` → `cancelled` sem baixar; `NotAllowedError` → `retry`; outro erro → `downloaded`.
- [x] 4.2 Implementar `shareFile` e `RecordingList`: linha `dd/MM HH:mm · duração · tamanho` com
  Abrir, Exportar e excluir (`ConfirmDialog` "Excluir gravação"); o arquivo é
  `new File([CSV_HEADER + '\n', ...chunks], meta.filename, { type: 'text/csv' })`; Abrir usa
  `useLogStore.addLog`; em `retry`, guardar o `File` e avisar "Toque em Exportar de novo.";
  erro de leitura mostra toast e mantém a gravação; ativa aparece "gravando", sem ações.
- [x] 4.3 `LogsTab`: `RecordingList` depois do rodapé dos logs; não renderiza sem gravações.
- [x] 4.4 Conferir no navegador: abrir (e abrir de novo), exportar (baixa o CSV), excluir, e o
  CSV exportado reimportado.
- [x] 4.5 Atualizar `openspec/specs/` a partir dos deltas (`live-recording` e
  `datalog-recordings` novas), `specs/master/datalog.md` (app como origem do CSV),
  `specs/live-roadmap.md` (E5 implementado; a linha de status também cita o E8),
  `CLAUDE.md` e `frontend/CLAUDE.md` (índices).
- [x] 4.6 `npm test`, `npm run build`, `openspec validate add-live-datalog-recording`, commit
  `feat: list, open and export recordings on the logs tab`.
- [ ] 4.7 Do usuário, no carro: gravar, bloquear a tela e voltar, exportar para o PC.
