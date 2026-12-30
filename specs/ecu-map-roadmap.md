# Roadmap — ler, editar e gravar o mapa da ECU

Levantamento feito em 2026-12-30. Cada entregável vira uma mudança OpenSpec própria
(`openspec/changes/<nome>`), analisada antes de implementar. A E1 (`add-partial-map-import`), a E2 (`unlock-ignition-lambda`) e a E3 (`add-ecu-map-read`, testada
só no simulador) estão implementadas; as demais, não.

## Objetivo

Trazer para o web a edição de mapa do app Android: ler da ECU (geral ou por tela), editar, enviar,
gravar na flash com controle de alteração, e importar de arquivo só as partes escolhidas. No celular,
a experiência de edição segue a do Android; no computador, o layout atual continua.

## Decisões

- **Um mapa só.** Arquivo e ECU alimentam o mesmo mapa; cada tabela (VE, Ignição, Lambda) guarda a
  própria origem (nome do arquivo, ou ECU com horário da leitura).
- **Sem leitura completa ao conectar.** Conectar não lê mapa nenhum. A fase continua sendo lida como
  hoje.
- **Leitura por tela e geral.** A tela busca só os eixos e a tabela que mostra; "Ler tudo" busca as três.
- **A transmissão pausa** durante a troca de comandos, como no Android, com envio em lote.
- **`#D04` espera o eco.** Sem eco, o app informa que a gravação não foi confirmada e mantém as
  alterações pendentes. O Android hoje não espera (`expectsEcho = false`). O eco **precisa ser
  confirmado na ECU real**.
- **Faixas do web** continuam (ver abaixo).

## Referência rápida do protocolo

| Comando | Uso |
|---------|-----|
| `#D00` / `#D01` | parar / retomar a transmissão |
| `#I20` / `#I21` | eixos RPM / MAP |
| `#F01`..`#F16` | linhas da VE |
| `#I01`..`#I16` | linhas de Ignição |
| `#A01`..`#A16` | linhas de Lambda alvo |
| `#D04` | grava a RAM **inteira** na flash |

`#PREFIX` lê; `#PREFIX;v0;...;v15` grava e a ECU ecoa. A linha 01 é o **menor** MAP (o web guarda a
tabela invertida, maior MAP em cima). São as mesmas linhas do CSV de mapa.

| Tabela | Faixa no web (bruto) | Unidade exibida |
|--------|----------------------|-----------------|
| VE | 100 a 9999 | bruto (décimos de %: 1000 = 100,0%) |
| Ignição | 0 a 100 | graus |
| Lambda | 0 a 2000 | λ (bruto / 1000) |

Leituras por tela: 2 eixos + 16 linhas = 18. Ler tudo: 2 + 48 = 50.

## Entregáveis, em ordem de prioridade

| # | Mudança OpenSpec | Entrega | Depende de | Tam. |
|---|------------------|---------|------------|------|
| E1 | `add-partial-map-import` | Importar só as tabelas escolhidas, origem por tabela | — | M |
| E2 | `unlock-ignition-lambda` | Telas Ignition e Lambda liberadas | — | P |
| E3 | `add-ecu-map-read` | Fila com pausa e lote, ler por tela e tudo | E1, E2 | G |
| E4 | `add-ecu-map-send` | Enviar para a RAM, marcas de não enviado, desfazer | E3 | M |
| E5 | `add-ecu-map-commit` | Gravar (`#D04`), baseline da flash, conflitos | E4 | G |
| E6 | `add-mobile-map-editor` | Edição no celular como no Android | E2 | G |
| E7 | `add-live-map-tuning` | Cursor ao vivo e envio automático | E4, E6 | M |

Tamanho relativo: P, M, G. E1 e E2 funcionam sem carro. E6 não depende da ECU e pode ser feito em
paralelo a partir do E2.

### E1 — Importação parcial

**Escopo**

- Escolher, ao importar, quais tabelas do arquivo entram: VE, Ignição, Lambda.
- Aceitar arquivo que só tem parte das tabelas (com `#I20` e `#I21`).
- Guardar e mostrar a origem de cada tabela na aba Arquivo.
- Confirmar antes de substituir só as tabelas que têm edição.
- Eixos diferentes dos do mapa carregado: não importar aquela tabela.
- Migrar o mapa salvo de quem já usa o app.

**Pronto quando:** importar só a VE troca apenas a VE, sua origem e seu histórico de desfazer.

**Decidir na análise:** o que o "Exportar mapa" escreve quando o mapa mistura origens, já que ele
parte das linhas do arquivo original (`rawLines`).

**Referências**

- Specs: `openspec/specs/map-import-export`, `mapa-arquivo`, `session-persistence`
- Código: `frontend/src/parsers/mapParser.ts`, `utils/mapExporter.ts`, `types/map.ts`,
  `store/mapStore.ts`, `persistence/mapPersistence.ts`, `features/mapa/arquivo/ArquivoTab.tsx`

### E2 — Ignition e Lambda

**Escopo**

- Liberar as duas abas: original, editável, gráfico, resetar e desfazer, sem auto-tuning.

**Pronto quando:** as duas abas editam e o CSV exportado leva as edições.

**Referências**

- Specs: `openspec/specs/mapa-ignition`, `mapa-lambda`, `heatmap-editing`, `navigation-guards`
- Código: `frontend/src/features/mapa/ignition/`, `lambda/`, `ve/VETab.tsx` (modelo),
  `features/mapa/EditableMapSection.tsx`, `components/MapaTabLink.tsx`

### E3 — Leitura da ECU

**Escopo**

- Fila única de comandos: `#D00`, espera 150 ms, descarta o que sobrou, envia o lote, `#D01` só
  quando a fila esvazia.
- Leitura espera a linha com o prefixo (até 3 s). Uma tabela é lida por inteiro ou não é aplicada.
- Suspender o religamento por 3 s sem quadros enquanto a fila está ocupada.
- Passar a leitura e a troca de fase para a mesma fila.
- Ações "Ler da ECU" por tela e "Ler tudo"; confirmar antes de descartar edições.
- Abrir a conexão também a partir de Mapas, ao pedir uma leitura.
- Permitir chegar às telas de mapa sem arquivo carregado, para ler da ECU.
- Simulador respondendo eixos e linhas.

**Pronto quando:** com o simulador, ler a VE faz 18 leituras numa única pausa e marca a origem "ECU".

**Decidido:** eixos diferentes ou tabela lida com edição abrem a janela de seleção da importação.
Mapa lido só da ECU exporta só eixos e tabelas, com aviso.

**Referências**

- Specs: `openspec/specs/live-connection`, `live-telemetry`, `live-phase`, `navigation-guards`
- Código web: `frontend/src/live/master/session.ts`, `phase.ts`, `store/liveStore.ts`,
  `live/simulator/simulatorTransport.ts`, `components/guards/RequireMap.tsx`
- Android (em `../mi-dashboard-android/`, fontes em `app/src/main/java/com/midashboard/`):
  `openspec/reference/ecu-protocol.md`, `ecu/StreamingGate.kt`, `ecu/DefaultEcuLink.kt`
  (`serviceGate`, `serviceBatch`), `ecu/EcuExchange.kt`, `vehicle/VehicleRepository.kt`
  (`readMapLive`), `openspec/changes/archive/2026-09-24-add-ecu-exchange-batching/design.md`
- Testes Android para portar os casos: `app/src/test/java/com/midashboard/ecu/StreamingGateBatchTest.kt`,
  `SyncExchangeBatchTest.kt`, `LinkLostWhileGatedTest.kt`
- Dados para o simulador: `../mi-dashboard-android/app/src/main/assets/mock/map.csv`

### E4 — Enviar para a RAM

**Escopo**

- Gravar na RAM só as linhas alteradas, em um lote; cada linha conta com o eco.
- Falha numa linha não interrompe as outras; informar quais falharam.
- Três estados visíveis por célula e tabela: não enviado, enviado e não gravado, igual à flash.
- Registro de cada escrita com o valor anterior, para desfazer.
- Edições não enviadas sobrevivem a reload.

**Pronto quando:** enviar, recarregar a página e desfazer funciona no simulador.

**Referências**

- Android: `openspec/specs/ecu-map-editing` ("Writing the map to the ECU", "unsent edits"),
  `ecu-shadow-state` ("Every write is a tracked, undoable change", "Send all pending"),
  `shadow/ShadowStore.kt`, `shadow/Address.kt`, `vehicle/VehicleRepository.kt` (`writeMapRows`)
- Testes: `shadow/ShadowStoreTest.kt`, `vehicle/WriteMapRowsRepositoryTest.kt`

### E5 — Gravar na flash e conflitos

**Escopo**

- "Gravar" com confirmação; `#D04` esperando o eco.
- Baseline da flash mantida pelo app (a ECU só informa a RAM).
- Comparar com a ECU **tabela a tabela, no momento da leitura** (o Android compara tudo ao conectar).
- Tela de conflitos: reaplicar ou descartar, com seleção e confirmação em lote.
- Avisar que o `#D04` grava também a fase invertida e qualquer outra mudança na RAM.

**Pronto quando:** desligar e religar o simulador antes de gravar gera conflito na próxima leitura, e
nenhuma alteração se perde sem o usuário decidir.

**Decidir na análise**

- Alteração pendente de tabela ainda não lida nesta conexão: o "Gravar" lê antes ou avisa.
- Se a ECU real não ecoar o `#D04`, como confirmar.

**Referências**

- Android: `openspec/specs/ecu-shadow-state`, `shadow/Reconciliation.kt`, `shadow/ShadowDocs.kt`,
  `openspec/changes/archive/2026-09-16-rework-ecu-pending-state`,
  `2026-09-16-sync-ram-with-ecu-reads`, `2026-09-24-fix-stale-reconciliation-conflicts`,
  `2026-09-25-redesign-reconciliation-review`
- Testes: `shadow/ReconciliationTest.kt`, `vehicle/ResolveConflictsRepositoryTest.kt`,
  `UnpersistedStateTest.kt`
- Web: `openspec/specs/live-phase` (muda o aviso de "não gravada na memória")

### E6 — Editor no celular

**Escopo**

- Modo paisagem, tabela inteira com eixos, cor pela faixa atual dos valores.
- Seleção por toque e arraste.
- Botões ±1, ±1%, diálogo de ajuste e interpolação H/V (o web já tem ajuste e interpolação).
- Alternar tabela e gráfico 2D/3D.
- Layout do computador sem mudança.

**Pronto quando:** dá para editar as três tabelas num celular sem teclado.

**Referências**

- Android: `openspec/specs/ecu-map-editing` ("Editable map table", "Graph view", "Value editing
  operations", "Landscape-only orientation"), `ui/maps/MapTableView.kt`, `MapEditOps.kt`,
  `MapGraphPresenter.kt`, `openspec/changes/archive/2026-09-14-add-ve-map-editor`,
  `2026-09-14-add-map-interpolation`
- Web: `frontend/src/components/HeatmapTable.tsx`, `MapWithChart/`, `utils/mapEditOps.ts`,
  specs `heatmap-editing`, `design-system`

### E7 — Cursor ao vivo e envio automático

**Escopo**

- Cursor automático seguindo RPM e MAP, com interpolação entre células; modo manual.
- Envio automático das linhas alteradas a cada 1 s, ligado com confirmação, com aviso sonoro.
- Pausa na queda da conexão e retoma sozinho.

**Pronto quando:** com o simulador, o cursor anda pela tabela e um ajuste é enviado sem tocar em
"Enviar".

**Referências**

- Android: `openspec/specs/ecu-map-editing` ("Cursor mode", "Automatic upload mode"),
  `ui/maps/CursorController.kt`, `AxisInterpolation.kt`, `MapsViewModel.kt` (`tickAutoUpload`)
- Testes: `ui/maps/CursorControllerTest.kt`, `AxisInterpolationTest.kt`
- Web: `frontend/src/live/alarms/` (som), `openspec/specs/live-telemetry`

## Fora do escopo

Correções, Comando Variável e Boost por Marcha aparecem no Android apenas como "em breve".

## Riscos a validar na ECU real

- Eco do `#D04`.
- Eco e tempo de resposta das linhas `#F`, `#I` e `#A` através da ponte ESP32.
- 150 ms de espera após o `#D00` são suficientes pela ponte.
