# map-reference Specification

## Purpose

Keeps the maps of the ECU and of the imported file as read-only references, separate from the map
being edited, and lets the user copy from them into the edit.

## Requirements

### Requirement: Two references and one edit
The app SHALL keep an ECU reference, a file reference and the map being edited independently. The map
being edited is the loaded map used by corrections, export and writing.

#### Scenario: Reading does not touch the edit
- **WHEN** VE has edits and VE is read from the ECU
- **THEN** only the ECU reference changes

#### Scenario: Importing over an edit
- **WHEN** VE is already being edited and VE is imported from a file
- **THEN** the file reference changes and the edit stays

#### Scenario: First import
- **WHEN** nothing is being edited and a file is imported
- **THEN** the file reference and the edit get the imported tables and axes

### Requirement: Reference section
The VE, Ignição and Lambda tabs SHALL show a collapsible, read-only "Comparar com a referência"
section. The "ECU" and "Arquivo" choice and the reference's origin and time SHALL be in the map
toolbar (see `mapa-layout`). A choice SHALL be enabled only when that source has the tab's table, and
the chosen source SHALL be remembered.

#### Scenario: Collapsed section
- **WHEN** the section is collapsed
- **THEN** the reference table and chart are hidden and the choice and origin are still in the toolbar

#### Scenario: Only one source
- **WHEN** VE was imported and never read
- **THEN** "Arquivo" is shown selected and "ECU" is disabled

#### Scenario: Switching
- **WHEN** both sources have VE and the user chooses "ECU"
- **THEN** the ECU values are shown and the edit does not change

#### Scenario: Axes of the reference
- **WHEN** the chosen reference has other RPM or MAP points than the edit
- **THEN** it is shown with its own points and the app says the axes differ

### Requirement: Copy to the edit
Each map tab SHALL offer "Copiar referência", which after a confirmation replaces the edited table
with the chosen reference's. When the axes differ the edit SHALL take the reference's axes, and the
confirmation SHALL name the other tables that move to those axes or, with another number of points,
are removed.

#### Scenario: Confirming
- **WHEN** the user copies VE and confirms
- **THEN** the edited VE equals the reference and one undo restores the previous values

#### Scenario: Cancelling
- **WHEN** the user cancels the confirmation
- **THEN** nothing changes

#### Scenario: Nothing edited yet
- **WHEN** VE was only read from the ECU and the user opens the VE tab
- **THEN** the edit section already shows the reference values, editable

### Requirement: Read and copy from the ECU screen
The ECU screen SHALL offer "Copiar tudo para edição", enabled only while the Master is streaming.
After a confirmation it reads the axes, the three tables and the settings lines, updates the ECU
reference and replaces the edit with them.

#### Scenario: Complete reading
- **WHEN** the user confirms and every line is answered
- **THEN** the edit and the ECU reference hold the ECU axes, tables and settings, without leaving the
  screen

#### Scenario: Incomplete reading
- **WHEN** a table or a settings group is not answered
- **THEN** the edit does not change and the user is told

#### Scenario: Cancelling
- **WHEN** the user cancels the confirmation
- **THEN** nothing is read

### Requirement: Editing without a reference
Every table and settings group SHALL be editable with or without a map loaded, with no step before
it. Until the first change the screen SHALL show what the edit would start from: the chosen reference,
or blank values. The first change SHALL create the edit from it, and "Gravar na ECU" and export SHALL
include only what has an edit. Confirming a value equal to the one shown SHALL NOT create it.

Blank SHALL be: VE 100, ignition 0, lambda 1.00, fuel temperature and start compensations 100,
pressure per RPM 9999, overboost 100 and every other value 0, on the axes of a loaded map or
else the standard 16 RPM and MAP points, with temperatures from -20 to 120 °C and 9 to 16 V.

A reference with other axes than the edit SHALL NOT be a starting point.

#### Scenario: From nothing
- **WHEN** nothing is loaded and the user types 850 in one VE cell
- **THEN** VE is being edited with 850 there and 100 elsewhere

#### Scenario: Over a reference
- **WHEN** VE was only read from the ECU and the user changes one cell
- **THEN** the edit equals the reference except that cell, and the reference does not change

#### Scenario: Looking only
- **WHEN** the user opens a tab and changes nothing
- **THEN** nothing is in edit and "Gravar na ECU" is disabled
