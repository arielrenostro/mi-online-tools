# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Ac. Rápida tab`
- TO: `### Requirement: Ac. Rápida section`

## MODIFIED Requirements

### Requirement: Ac. Rápida section
"Ajustes do motor" SHALL have an "Ac. Rápida" section at `/mapa/motor/aceleracao`, showing the
acceleration fields with their software names and units in the blocks "Rápida × RPM",
"Rápida × Ângulo TPS", "Enriquecimento" (dTPS Gatilho, dTPS Const., dTPS Adic. Max.) and "Kick"
(Nº Pulsos Kick, Nº Pulsos por Ciclo, dTPS Kick). It SHALL NOT show "rpm kick <".

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** the blocks are in one column below the section selector

### Requirement: Tab actions
The section SHALL offer the "ECU"/"Arquivo" choice, "Ler da ECU", "Copiar referência", "Gravar na
ECU", undo and redo, with the enabling and confirmation rules of the table tabs. With no edit, the
fields SHALL show the reference read-only, or "—" and disabled when there is none.

#### Scenario: Only read from the ECU
- **WHEN** acceleration was read and nothing copied
- **THEN** the values are shown read-only and "Copiar referência" creates the edit

#### Scenario: Disconnected
- **WHEN** the Master is not streaming
- **THEN** editing works and reading and writing are disabled
