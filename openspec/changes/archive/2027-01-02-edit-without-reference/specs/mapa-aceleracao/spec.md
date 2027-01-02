# Spec Delta

## MODIFIED Requirements

### Requirement: Tab actions
The section SHALL offer the "ECU"/"Arquivo" choice, "Ler da ECU", "Copiar referência", "Gravar na
ECU", undo and redo, with the enabling and confirmation rules of the table tabs. With no edit, the
fields SHALL show what the edit would start from (see `map-reference`), editable.

#### Scenario: Only read from the ECU
- **WHEN** acceleration was read and nothing copied
- **THEN** the values of the reference are shown editable and changing one creates the edit

#### Scenario: Disconnected
- **WHEN** the Master is not streaming
- **THEN** editing works and reading and writing are disabled
