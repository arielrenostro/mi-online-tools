# mapa-arquivo Specification

## Purpose
The Arquivo tab of Mapa is the single place to manage the ECU map: load or replace it, export the
edited result, remove it, and see what is currently loaded. It works with or without a map, so it
is also the entry point for starting a Mapa session from scratch.

## Requirements

### Requirement: Arquivo tab in Mapa
The Mapa section SHALL provide an "Arquivo" tab, routed at `/mapa/arquivo`, listed before Eficiência Volumétrica, Ignition
and Lambda in the tab bar. The tab SHALL be reachable whether or not a map is loaded, and SHALL be
the only place that offers import, replace, export and removal of the map.

#### Scenario: Tab order
- **WHEN** the user opens any Mapa route
- **THEN** the tab bar lists Arquivo, Eficiência Volumétrica, Ignition and Lambda, in that order, and no separate
  actions menu is present in the tab bar

#### Scenario: Opening the tab without a map
- **WHEN** no map is loaded and the user navigates to `/mapa/arquivo`
- **THEN** the tab renders normally, showing the empty state described below, instead of
  redirecting or showing a prerequisite notice

#### Scenario: Reloading on the tab
- **WHEN** the user reloads the browser while on `/mapa/arquivo`
- **THEN** the app loads on the same route and, once session restore completes, the tab reflects
  the restored map (or the empty state if there is none)

### Requirement: Loading a map from the Arquivo tab
With no map loaded, the Arquivo tab SHALL let the user load a map by choosing a `.csv` file through a
native file picker or by dropping a `.csv` file onto the tab. The loaded file SHALL be parsed
client-side as defined in `map-import-export`, without navigating away from the tab.

#### Scenario: Empty state
- **WHEN** no map is loaded
- **THEN** the tab shows that no map is loaded, an "Importar mapa" action and a drop area; the
  "Exportar mapa" and "Remover mapa" actions and the map information are not shown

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
- **THEN** the tab shows an error message, and the previously loaded map, if any, remains loaded
  and unchanged

#### Scenario: Importing in progress
- **WHEN** a file is being parsed
- **THEN** the import actions are disabled and indicate that the import is in progress

### Requirement: Replacing the loaded map
With a map loaded, the Arquivo tab SHALL offer "Importar mapa" (and accept drops) to import from
another file. Each selected table SHALL replace the loaded one as both original and editable values,
with an empty edit history; other tables, logs, time selection and correction runs stay untouched.

#### Scenario: Replacing an unedited map
- **WHEN** no selected table has edits and the user confirms the selection
- **THEN** the selected tables are loaded without a further confirmation

#### Scenario: Replacing an edited map
- **WHEN** a selected table has edits
- **THEN** the selection says those edits will be lost, naming the tables, before the user confirms

#### Scenario: Unselected table with edits
- **WHEN** Ignição has edits and only VE is imported
- **THEN** Ignição keeps its values, edits and undo history, with no warning about them

#### Scenario: Logs and runs are preserved
- **WHEN** any table of the map is replaced
- **THEN** imported logs, their active state, the time selection and every correction run remain
  as they were

### Requirement: Exporting the map from the Arquivo tab
The Arquivo tab SHALL offer an "Exportar mapa" action that downloads the currently edited map as
defined by the "Client-side CSV export" requirement of `map-import-export`. The action SHALL be
shown only while a map is loaded.

#### Scenario: Exporting with a map
- **WHEN** a map is loaded and the user activates "Exportar mapa"
- **THEN** the browser immediately downloads the `_tuned` CSV with the current VE, ignition and
  lambda-target values, with no intermediate dialog, and the app stays on the tab

#### Scenario: Exporting without a map
- **WHEN** no map is loaded
- **THEN** "Exportar mapa" is not shown

### Requirement: Removing the map
The Arquivo tab SHALL offer a "Remover mapa" action, shown only while a map is loaded. Removing SHALL
require confirmation, and on confirmation SHALL discard the original map, the editable tables and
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

### Requirement: Map information
With a map loaded, the Arquivo tab SHALL show the base file name, the grid size as RPM columns × MAP
rows, the RPM range, the MAP range in kPa, and, for each of VE, Ignição and Lambda alvo, either that
it is not loaded or its origin (the file name or "ECU", with the time) and how many cells differ from
the imported values.

#### Scenario: Freshly imported map
- **WHEN** a map was just loaded and nothing was edited
- **THEN** the tab shows the file name, grid size, RPM range and MAP range, and each loaded table
  shows its origin and no edits

#### Scenario: Edited tables
- **WHEN** the user has changed 7 VE cells and 2 ignition cells in the editable tables
- **THEN** the information shows 7 edited cells for VE, 2 for Ignição and no edits for Lambda alvo

#### Scenario: Information follows edits live
- **WHEN** the user edits a cell in the Eficiência Volumétrica tab and returns to the Arquivo tab
- **THEN** the edited-cell counts reflect the change, and undoing it back to the original value
  makes that cell stop counting as edited

#### Scenario: Non-standard grid size
- **WHEN** the loaded file declares a number of breakpoints different from the default
- **THEN** the grid size and ranges shown are those of that file

#### Scenario: Table not loaded
- **WHEN** only VE is loaded
- **THEN** Ignição and Lambda alvo are shown as not loaded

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
The Arquivo tab SHALL offer "Ler tudo", with or without a loaded map.

#### Scenario: No map loaded
- **WHEN** the user taps "Ler tudo" with no map loaded and the reading succeeds
- **THEN** the map is loaded from the ECU, without a file

### Requirement: Exporting a map without a base file
When the loaded map has no lines other than axes and tables, exporting SHALL warn that the file is
not a complete MasterInjection map and SHALL export it if the user confirms.

#### Scenario: Map read only from the ECU
- **WHEN** the user exports a map that was only read from the ECU
- **THEN** the app warns that other parameters are missing, and on confirmation downloads the axes and
  the loaded tables
