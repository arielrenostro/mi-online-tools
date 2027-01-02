# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
