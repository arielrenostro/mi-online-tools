# Spec Delta

## MODIFIED Requirements

### Requirement: Ac. Rápida section
The "Ajustes do motor" screen SHALL show the acceleration fields with their software names and units
in the blocks "Rápida × RPM", "Rápida × Ângulo TPS", "Enriquecimento" (dTPS Gatilho, dTPS Const.,
dTPS Adic. Max.) and "Kick" (Nº Pulsos Kick, Nº Pulsos por Ciclo, dTPS Kick). It SHALL NOT show
"rpm kick <".

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** these blocks are in the single column of the screen

### Requirement: Tab actions
The acceleration blocks SHALL use the toolbar of the "Ajustes do motor" screen, with the enabling and
confirmation rules of the table tabs. With no edit, the fields SHALL show what the edit would start
from (see `map-reference`), editable.

#### Scenario: Only read from the ECU
- **WHEN** acceleration was read and nothing copied
- **THEN** the values of the reference are shown editable and changing one creates the edit

#### Scenario: Disconnected
- **WHEN** the Master is not streaming
- **THEN** editing works and reading and writing are disabled
