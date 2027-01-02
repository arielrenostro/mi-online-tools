# Spec Delta

## REMOVED Requirements

### Requirement: Replacing the loaded map
**Reason**: Importing no longer replaces the edit.
**Migration**: See "Replacing the file reference".

### Requirement: Map information
**Reason**: There are now two references and an edit.
**Migration**: See "Information per map".

## MODIFIED Requirements

### Requirement: Arquivo tab in Mapa
The Mapa section SHALL provide a tab labeled "Geral" (the Arquivo tab of these specs), routed at `/mapa/arquivo`, listed before Eficiência Volumétrica, Ignition
and Lambda in the tab bar. The tab SHALL be reachable whether or not a map is loaded, and SHALL be
the only place that offers import, replace, export and removal of the map.

#### Scenario: Tab order
- **WHEN** the user opens any Mapa route
- **THEN** the tab bar lists Geral, Eficiência Volumétrica, Ignition and Lambda, in that order, and no separate
  actions menu is present in the tab bar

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

## ADDED Requirements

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
The Arquivo tab SHALL show, for each table, whether it is in the file reference (file name and time),
in the ECU reference (time) and in the edit, and the grid size and RPM and MAP ranges of the edit.

#### Scenario: Only read from the ECU
- **WHEN** VE was read and nothing copied
- **THEN** VE shows the ECU time and that it is not being edited

### Requirement: Actions over the whole map
The Arquivo tab SHALL offer "Copiar tudo para edição", from a chosen reference, and "Gravar tudo na
ECU", which writes the axes and every edited table, next to "Salvar na memória". Each follows the
rules and confirmations of its per-table action.

#### Scenario: Copy all
- **WHEN** the user copies everything from the ECU and confirms
- **THEN** the edit has the ECU axes and every table of the ECU reference

#### Scenario: Write all
- **WHEN** three tables are edited and the user confirms "Gravar tudo na ECU"
- **THEN** 2 axis lines and 48 table lines are sent in a single pause
