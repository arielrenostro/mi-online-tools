# mapa-arquivo Specification

## Purpose
The Geral tab of Mapa (called the Arquivo tab in these specs) is the single place to manage the ECU map: load or replace it, export the
edited result, remove it, and see what is currently loaded. It works with or without a map, so it
is also the entry point for starting a Mapa session from scratch.

## Requirements

### Requirement: Arquivo tab in Mapa
The Mapa section SHALL provide a tab labeled "Geral" (the Arquivo tab of these specs), routed at
`/mapa/arquivo`, listed before Combustível, Ignição, Lambda and Ajustes do motor in the tab bar. The
tab SHALL be reachable whether or not a map is loaded, and SHALL be the only place that offers import,
replace, export and removal of the map.

#### Scenario: Tab order
- **WHEN** the user opens any Mapa route
- **THEN** the tab bar lists Geral, Combustível, Ignição, Lambda and Ajustes do motor, in that order,
  and no separate actions menu is present in the tab bar

#### Scenario: Opening the tab without a map
- **WHEN** no map is loaded and the user navigates to `/mapa/arquivo`
- **THEN** the tab renders normally, showing the empty state described below, instead of
  redirecting or showing a prerequisite notice

#### Scenario: Reloading on the tab
- **WHEN** the user reloads the browser while on `/mapa/arquivo`
- **THEN** the app loads on the same route and, once session restore completes, the tab reflects
  the restored map (or the empty state if there is none)

#### Scenario: Name in messages
- **WHEN** another screen links to or mentions this tab
- **THEN** it calls it "Geral"

### Requirement: Loading a map from the Arquivo tab
With no map loaded, the Arquivo tab SHALL let the user load a map by choosing a `.csv` file through a
native file picker or by dropping a `.csv` file onto the tab. The loaded file SHALL be parsed
client-side as defined in `map-import-export`, without navigating away from the tab.

#### Scenario: Empty state
- **WHEN** no map is loaded
- **THEN** the tab shows the empty table of "Information per map" with a notice that no map is
  loaded and that a CSV can be imported or dropped, with "Importar mapa" highlighted; "Exportar
  mapa" and "Remover mapa" are not shown

#### Scenario: Choosing a file
- **WHEN** the user selects a valid MasterInjection map CSV through the picker and confirms the
  table selection
- **THEN** the selected tables are loaded, the tab switches to showing the map's information and
  actions, and the app stays on `/mapa/arquivo`

#### Scenario: Dropping files
- **WHEN** the user drops one or more files onto the tab and at least one is a `.csv`
- **THEN** the first `.csv` file is offered for import and the other files are ignored

#### Scenario: Dropping no CSV
- **WHEN** the user drops files and none is a `.csv`
- **THEN** nothing is loaded and the current map, if any, is unchanged

#### Scenario: Unreadable file
- **WHEN** the selected file cannot be parsed as a map
- **THEN** an error toast is shown, and the previously loaded map, if any, remains loaded
  and unchanged

#### Scenario: Importing in progress
- **WHEN** a file is being parsed
- **THEN** the import actions are disabled and indicate that the import is in progress

### Requirement: Exporting the map from the Arquivo tab
The Arquivo tab SHALL offer an "Exportar mapa" action that downloads the currently edited map as
defined by the "Client-side CSV export" requirement of `map-import-export`. The action SHALL be
shown only while a map is being edited.

#### Scenario: Exporting with a map
- **WHEN** a map is loaded and the user activates "Exportar mapa"
- **THEN** the browser immediately downloads the `_tuned` CSV with the current VE, ignition and
  lambda-target values, with no intermediate dialog, and the app stays on the tab

#### Scenario: Exporting without a map
- **WHEN** no map is loaded
- **THEN** "Exportar mapa" is not shown

### Requirement: Removing the map
The Arquivo tab SHALL offer a "Remover mapa" action, shown only while a map is loaded. Removing SHALL
require confirmation, and on confirmation SHALL discard both references, the editable tables and
their undo/redo history, and the persisted copy of the map, so that a reload does not bring it
back. Imported logs, the time selection, the constants, the filters and every correction run SHALL
NOT be affected.

#### Scenario: Confirming removal
- **WHEN** the user activates "Remover mapa" and confirms
- **THEN** the map is discarded, the tab shows the empty state, and reloading the browser does not
  restore the map

#### Scenario: Cancelling removal
- **WHEN** the user activates "Remover mapa" and cancels the confirmation
- **THEN** the map and its edits remain exactly as they were

#### Scenario: Confirmation mentions unsaved edits
- **WHEN** the map has edits and the user activates "Remover mapa"
- **THEN** the confirmation states that the edits will be lost and that exporting first keeps them

#### Scenario: Removal keeps the rest of the session
- **WHEN** the map is removed while logs are imported and correction runs exist
- **THEN** the logs, the time selection and the correction runs are still present afterwards

#### Scenario: Staying in Mapa after removal
- **WHEN** the map is removed from the Arquivo tab
- **THEN** the app stays on `/mapa/arquivo` and does not navigate to Home

### Requirement: Choosing which tables to import
After a file is chosen or dropped on the Arquivo tab, the app SHALL list VE, Ignição and Lambda alvo,
each as a full-width icon button, with a line saying what will happen to it, whose border and check
mark show whether it is selected, with every table the file offers selected and the others
unavailable, and SHALL change nothing until the user confirms.

#### Scenario: Importing only VE
- **WHEN** the file offers the three tables and the user leaves only VE selected and confirms
- **THEN** only VE is taken from the file

#### Scenario: Table not in the file
- **WHEN** the file has no ignition rows
- **THEN** Ignição is listed as not available in the file and cannot be selected

#### Scenario: Toggling a table
- **WHEN** the user taps a table's button
- **THEN** the table is selected or unselected and the button's border shows which

#### Scenario: Select all
- **WHEN** the user taps "Selecionar todos"
- **THEN** the axes and every table the file offers are selected, and the unavailable ones stay unselected

#### Scenario: Unselect all
- **WHEN** the user taps "Desmarcar todos"
- **THEN** nothing is selected, except the axes when no map is loaded, and the confirm action is disabled

#### Scenario: Nothing selected
- **WHEN** the user unselects every table and, with a map loaded, the axes
- **THEN** the confirm action is disabled

#### Scenario: Only the axes
- **WHEN** a map is loaded and only "Eixos RPM e MAP" is selected
- **THEN** confirming takes the file's breakpoints and keeps every table

#### Scenario: Cancelling
- **WHEN** the user closes the selection
- **THEN** the loaded map, if any, is unchanged

### Requirement: RPM and MAP axes are an importable item
The selection SHALL offer "Eixos RPM e MAP" alongside the tables, selected by default. With no map
loaded the axes SHALL be imported and the item cannot be unselected. When the file's breakpoints
differ from the loaded map's but have the same count, any selection SHALL be allowed, without
interpolation, and the app SHALL warn which tables end up on axes from another source. When the count
differs, the app SHALL import only if the axes and every loaded table are selected.

#### Scenario: Tables without the axes
- **WHEN** the file has other breakpoints and only VE is selected
- **THEN** the selection warns that VE goes onto the current axes, and confirming keeps them

#### Scenario: Axes without every table
- **WHEN** the file has other breakpoints and the axes and VE are selected while Ignição is loaded
- **THEN** the selection warns that Ignição keeps its values on the file's axes, and confirming takes
  the file's axes, which the next export writes

#### Scenario: Axes and every loaded table
- **WHEN** the axes and every loaded table are selected
- **THEN** the map takes the file's breakpoints and no axes warning is shown

#### Scenario: Different number of breakpoints
- **WHEN** the file has another number of breakpoints and only VE is selected
- **THEN** the selection says what else must be selected and the confirm action is disabled

### Requirement: Origin of each table
The app SHALL record, for each loaded table, the file it came from and when it was imported.

#### Scenario: Mixed origins
- **WHEN** the map was loaded from file A and VE was then imported from file B
- **THEN** VE shows file B and the other tables show file A

### Requirement: Read everything from the ECU
The Arquivo tab SHALL offer "Ler tudo da ECU", with or without a loaded map.

#### Scenario: No map loaded
- **WHEN** the user taps "Ler tudo da ECU" with no map loaded and the reading succeeds
- **THEN** the map is loaded from the ECU, without a file

### Requirement: Exporting a map without a base file
When the loaded map has no lines other than axes and tables, exporting SHALL warn that the file is
not a complete MasterInjection map and SHALL export it if the user confirms.

#### Scenario: Map read only from the ECU
- **WHEN** the user exports a map that was only read from the ECU
- **THEN** the app warns that other parameters are missing, and on confirmation downloads the axes and
  the loaded tables

### Requirement: Replacing the file reference
"Importar mapa" SHALL replace the selected tables of the file reference, with the selection rules of
"Choosing which tables to import". Tables already being edited SHALL NOT change, and the selection
SHALL NOT warn about lost edits.

#### Scenario: Importing over edits
- **WHEN** VE has edits and VE is imported
- **THEN** the edit keeps its values and the file reference has the new VE

#### Scenario: Logs and runs
- **WHEN** a file is imported
- **THEN** logs, time selection and correction runs stay as they were

### Requirement: Information per map
The Arquivo tab SHALL show one comparison table, "O que está carregado", with a row per table (VE,
Ignição, Lambda alvo) and the columns "Arquivo", "Em edição" and "ECU", marking where each table is.
The "Arquivo" heading SHALL say when the file was imported ("importado em …") and the "ECU" heading
when it was read ("lida em …"). A last row, "Origem", SHALL give the file name and the grid size and
RPM and MAP ranges of the edit. When the tables of a reference have different origins, each
cell SHALL give its own and "Origem" SHALL say there are several.

#### Scenario: Only read from the ECU
- **WHEN** VE was read and nothing copied
- **THEN** VE is marked only in the "ECU" column and the "ECU" heading shows the time of the reading

#### Scenario: Narrow screen
- **WHEN** the screen is narrow
- **THEN** the cells show only the mark and the actions are below the table

### Requirement: Actions over the whole map
The Arquivo tab SHALL group its actions in named categories, beside the table on wide screens and
below it on narrow ones: "Arquivo" ("Importar mapa", "Exportar mapa"); "Copiar para a edição" ("Do
arquivo", "Da ECU", which copy every table of that reference and are disabled without it); "ECU"
("Ler tudo da ECU", "Gravar tudo na ECU", which writes the axes and every edited table, and "Salvar
na memória"), showing whether it is connected and, when it is not, where to connect; and "Descartar"
("Remover mapa", only with a map). Copying and writing follow the rules and confirmations of their
per-table actions.

#### Scenario: Copy all
- **WHEN** the user taps "Da ECU" and confirms
- **THEN** the edit has the ECU axes and every table of the ECU reference

#### Scenario: Write all
- **WHEN** three tables are edited and the user confirms "Gravar tudo na ECU"
- **THEN** 2 axis lines and 48 table lines are sent in a single pause

### Requirement: Settings groups in the Geral tab
"Injeção", "Partida", "Ac. Rápida", "Rotação", "Sensores" and "Câmbio" SHALL appear as items of
the import selection and as rows of "O que está carregado", and "Copiar para a edição", "Ler tudo da
ECU", "Gravar tudo na ECU" and "Remover mapa" SHALL include them.

#### Scenario: Importing only acceleration
- **WHEN** the user selects only "Ac. Rápida" in the import dialog
- **THEN** only that group of the file reference changes

#### Scenario: Removing
- **WHEN** the map is removed
- **THEN** every group is discarded with it

### Requirement: Compensation rows in the Geral tab
The import selection and "O que está carregado" SHALL show "Compensações de combustível" and
"Compensações de ignição", each covering its curves. "Copiar para a edição", "Ler tudo da ECU",
"Gravar tudo na ECU" and "Remover mapa" SHALL include them.

#### Scenario: Importing fuel compensations
- **WHEN** the user selects only "Compensações de combustível"
- **THEN** only the four fuel curves of the file reference change

#### Scenario: Incomplete file
- **WHEN** the file has only some of the fuel curve lines
- **THEN** the item is offered and takes only those curves

### Requirement: Boost row in the Geral tab
The import selection and "O que está carregado" SHALL show "Controle de boost", covering the three
boost groups. "Copiar para a edição", "Ler tudo da ECU", "Gravar tudo na ECU" and "Remover mapa"
SHALL include them.

#### Scenario: Importing boost only
- **WHEN** the user selects only "Controle de boost"
- **THEN** only the boost groups of the file reference change

#### Scenario: File with part of the lines
- **WHEN** the file has `#X10` and no `#G03`
- **THEN** the item is offered and takes the groups whose lines are all there

### Requirement: Pedal response row in the Geral tab
The import selection and "O que está carregado" SHALL show "Resposta do pedal", and "Copiar para a
edição", "Ler tudo da ECU", "Gravar tudo na ECU" and "Remover mapa" SHALL include it.

#### Scenario: Importing the pedal only
- **WHEN** the user selects only "Resposta do pedal"
- **THEN** only the pedal response of the file reference changes
