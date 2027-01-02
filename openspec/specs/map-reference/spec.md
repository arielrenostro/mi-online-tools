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
The VE, Ignition and Lambda tabs SHALL show a collapsible, read-only "Referência" section with an
"ECU" and an "Arquivo" choice. The choice and the label with the reference's origin and time SHALL be
inside the section, hidden while it is collapsed. A choice SHALL be enabled only when that source has
the tab's table, and the chosen source SHALL be remembered.

#### Scenario: Collapsed section
- **WHEN** the section is collapsed
- **THEN** neither the choice nor the origin label is shown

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
- **THEN** the reference is shown, the edit section says there is no table being edited and
  "Copiar referência" creates it

### Requirement: Read and copy from the ECU screen
The ECU screen SHALL offer "Copiar tudo para edição", enabled only while the Master is streaming.
After a confirmation it reads the axes and the three tables, updates the ECU reference and replaces
the edit with them.

#### Scenario: Complete reading
- **WHEN** the user confirms and every line is answered
- **THEN** the edit and the ECU reference hold the ECU axes and tables, without leaving the screen

#### Scenario: Incomplete reading
- **WHEN** a table is not answered
- **THEN** the edit does not change and the user is told

#### Scenario: Cancelling
- **WHEN** the user cancels the confirmation
- **THEN** nothing is read
