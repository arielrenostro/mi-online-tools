# Design

## Context

The official software keeps compensation curves in a "Correções" sub-tab of Mapas Combustível and
Mapas Ignição. The app does not edit them. They are seven curves of 8 points, each one a whole line
of the map file (8 values, then 8 breakpoints), the same shape as "Rotação na Lenta × CLT".

The user wants them close to the fuel and ignition maps and visually prominent. Hondata (compensations
listed under Fuel and Ignition, coloured values) and FuelTech (side panel grouped by subject) were the
references.

The UI calls them **compensações**: "correção" already means the VE correction computed from logs.

## Goals / Non-Goals

**Goals**
- Edit the seven curves next to the map they affect, on a computer and on a phone.
- Show the shape of every curve without opening it.
- Keep the table actions and the chart switches together with the tables and charts.

**Non-Goals**
- "Correções Aut." (a closed-loop grid that the map file does not store).
- Compensations for Lambda and Mapa Comando.
- Changes to the VE correction computed from logs.
- New validation rules between curves.

**Anti-goals:** a screen where "Gravar na ECU" does not make clear what is written; losing the chart
of the 16×16 tables; a second, different editing behaviour for curves.

## Approaches

| Approach | Trade-off | Result |
|---|---|---|
| One "Compensações" tab with sections | All curves in one place, far from their maps | Liked, then replaced |
| Sub-tabs inside the map tabs | Close to the maps, two tab levels, curves hidden until opened | Rejected |
| Sections of "Ajustes do motor" | No new tab, mixes curves with loose fields | Rejected |
| Card strip above the content of each map tab | Full table width, pushes content down | Used on narrow screens only |
| **List with thumbnails beside the map of each tab** | Takes about 140 px from the table | **Chosen** |

## Navigation

- Tab bar: Geral, **Combustível** (today "Eficiência Volumétrica"), Ignição, Lambda, Ajustes do
  motor.
- Combustível and Ignição each get a menu of items with thumbnails:

| Tab | Item | Line |
|---|---|---|
| Combustível | Mapa VE | `#F01`–`#F16` |
| | Temp. motor | `#F30` |
| | Temp. ar | `#F31` |
| | Partida × motor | `#F32` |
| | Tempo morto | `#F40` |
| Ignição | Mapa de ignição | `#I01`–`#I16` |
| | Temp. motor | `#I30` |
| | Temp. ar | `#I31` |
| | Dwell × bateria | `#I40` |

- The "Combustível" section of "Ajustes do motor" is renamed to "Injeção", so the name is not used
  twice. Its address stays `/mapa/motor/combustivel`.
- `/mapa/ve` and `/mapa/ignition` stay as the main maps; curves are routes below them
  (`/mapa/ve/clt`, `iat`, `partida`, `tempo-morto`; `/mapa/ignition/clt`, `iat`, `dwell`). Each tab remembers its last item.
- Wide screen: the menu is a column at the left of the content. Narrow screen (below `lg`): it is a
  horizontally scrolling strip above the map toolbar, with the current item scrolled into view. The
  toolbar stays sticky; the strip scrolls away.
- Each item requires only its own content: a curve opens without the VE or ignition table loaded.
- Messages that today say "Eficiência Volumétrica" say "Combustível", or "Mapa VE" when they mean the
  table.
- A thumbnail draws the edit, or the shown reference when there is no edit. Without either, the item
  is listed with an empty thumbnail and opens the "not loaded" notice (link to Geral, "Ler da ECU").

## Screen layout

The general pattern (item menu, table with chart, tools line, curve table) is a project standard,
written in `specs/design-system/spec.md` of this change. This section says how it applies here. With
the change, add a short paragraph about it to `CLAUDE.md` and make `mapa-layout` point to it.

Screens that did not follow the standard are changed too:

- **Rotação na Lenta × CLT**: one vertical table (CLT, RPM) at every width, chart at the right or
  below, Ajuste and Interpolar (V) on the RPM column, RPM cells coloured by value. The "Limites" block
  stays above.
- **Ac. Rápida ramps**: the two fields of each ramp come before its chart.

The sections of "Ajustes do motor" made of loose fields are not a subject with tables or curves and
keep their own navigation.

Order on every item: menu, map toolbar (unchanged, see `mapa-layout`), reference section (16×16
only), tools line, table and chart, extra sections.

### Tools line

| Item | Table actions | Chart switches |
|---|---|---|
| Mapa VE, Mapa de ignição | Ajuste (F2), interpolate horizontal (H), interpolate vertical (V) | MAP×RPM / RPM×MAP, 2D / 3D |
| Curves | Ajuste (F2), Interpolar (V) | none |

- Side by side: one line, table actions at the left over the table, chart switches over the chart,
  following the draggable divider.
- Stacked (the section is too narrow for both): table actions above the table, chart switches above
  the chart.
- The reference section keeps its chart switches above its own chart. Lambda gets the same tools line.
- The correction section of Combustível stays below the edited map, unchanged.

### 16×16 items

Table and chart as today: side by side with a draggable divider, stacked when the section is narrower
than 700 px. With the menu column this happens in slightly wider windows than today.

### Curve items

- One vertical table of 8 rows (breakpoint, value). Wide: narrow table at the left, chart with the
  rest of the width. Narrow: table above, chart below. The chart looks like the 2D chart of the maps;
  no card around the curve.
- Value cells are coloured by value.
- The chart allows dragging a point up or down (value only), like the idle graph.
- Reference as in `mapa-layout` for curves: dashed line on the chart and the reference value beside a
  differing cell. There is no collapsible reference section.
- The table is the one of the 16x16 maps, with breakpoint and value as cells: every shortcut works on
  both columns. Decided on 2027-01-02 at the user's request; before, breakpoints were loose fields.

## Data

| Line | Value | Breakpoint |
|---|---|---|
| `#F30`, `#F31`, `#F32` | % | CLT or IAT, file − 273 = °C |
| `#F40` | dead time, us | battery, file ÷ 10 = V |
| `#I30`, `#I31` | degrees, may be negative | CLT or IAT, file − 273 = °C |
| `#I40` | dwell, us | battery, file ÷ 10 = V |

Positions 1 to 8 are values, 9 to 16 breakpoints, values 1:1. Confirmed on 2027-01-02 in the official
software by editing, saving and comparing; "Gravar" on the "Correções" sub-tabs sends these whole
lines.

The official software fails to save a map with a fractional battery voltage, so the app accepts whole
volts only.

- One settings group per curve, on the mechanism of `utils/mapSettings.ts`: references, edit, undo,
  copy, import, export, read and write act on the item shown. Writing follows "Writing settings reads
  first" and reads back.
- Validation: breakpoints strictly increasing; whole volts; no negative value except the ignition
  advance. Invalid values block writing and exporting, marked on the field.
- Geral: the import selection and "O que está carregado" show two rows, "Compensações de combustível"
  and "Compensações de ignição", not seven. "Ler tudo", "Gravar tudo", "Copiar para a edição" and
  "Remover mapa" include them.
- The ECU screen's "Copiar tudo para edição" includes them.
- Maps saved before this change get the new groups from the lines already kept; the edit gets none.
- The simulator answers, keeps and echoes the seven lines.

## Constraints

- No new dependency, no backend.
- Results of actions are toasts; field errors stay on the field.

## Risks

- **These lines are not tested against a real ECU.** Reading and writing were seen only between the
  official software and a simulator. Only complete lines are applied and writes are confirmed by
  reading back, so a failure is reported rather than silently lost.
- `mapSettings.ts` already has groups named `fuel` and `start` (loose fields of "Ajustes do motor");
  the curve groups need other ids.

## Specs to change

New `mapa-compensacoes`; modified `design-system` (delta already written), `mapa-layout` (menu and tools line), `mapa-ve` (tab label, items),
`heatmap-editing` (tools line; it still lists undo and redo on the table toolbar,
which `mapa-layout` moved to the map toolbar), `map-settings`, `mapa-arquivo`, `navigation-guards`,
`session-persistence`, `ecu-map-read`, `ecu-map-write`, `mapa-rotacao`, `mapa-aceleracao`.

## Left to the builder

Thumbnail drawing, colour scale of the curve cells, whether the curve table reuses `HeatmapTable`,
and the order of the implementation inside each task group.
