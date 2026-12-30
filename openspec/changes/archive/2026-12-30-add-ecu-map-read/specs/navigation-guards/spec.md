# Spec Delta

## ADDED Requirements

### Requirement: A missing table can be read from the ECU
The notice shown for a table that is not loaded SHALL also offer "Ler da ECU" for that table, besides
the link to the Arquivo tab.

#### Scenario: Reading from the notice
- **WHEN** the user opens `/mapa/ignition` without the table and taps "Ler da ECU"
- **THEN** the axes and ignition lines are read and the tab shows the table, with no navigation
