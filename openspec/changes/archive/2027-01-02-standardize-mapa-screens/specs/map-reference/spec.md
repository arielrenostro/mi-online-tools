# Spec Delta

## MODIFIED Requirements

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
