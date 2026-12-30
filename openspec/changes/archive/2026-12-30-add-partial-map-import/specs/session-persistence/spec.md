# Spec Delta

## ADDED Requirements

### Requirement: Table origins and partial maps persist
A reload SHALL restore which tables are loaded, each one's original and edited values and its origin,
and the base file used for export. A map saved by a version without table origins SHALL be restored
with its three tables attributed to the saved file, keeping every edit and without an error.

#### Scenario: Reload after a partial import
- **WHEN** VE was imported from another file and the user reloads
- **THEN** every table comes back with its values and origin

#### Scenario: Reload with a single table
- **WHEN** only VE is loaded and the user reloads
- **THEN** VE is restored and the other tables are still not loaded

#### Scenario: Map saved by the previous version
- **WHEN** the app starts after the update with a saved, edited map
- **THEN** the three tables are restored with their edits and show the saved file as their origin

#### Scenario: Edit just before an import
- **WHEN** the user edits a cell and immediately imports that table from a file
- **THEN** after a reload the table holds the imported values, not the earlier edit
