# Spec Delta

## MODIFIED Requirements

### Requirement: Writing the edited map
Each map tab SHALL offer "Gravar na ECU", which after a confirmation writes the edited RPM and MAP
axes and that tab's table to the ECU RAM. It SHALL NOT read or compare the ECU before writing tables,
and SHALL be enabled only while the Master is streaming and the table is being edited. Settings tabs
follow "Writing settings" and send no axes.

#### Scenario: Writing VE
- **WHEN** the user confirms "Gravar na ECU" on the VE tab
- **THEN** the 2 axis lines and the 16 VE lines are sent in a single pause of the streaming

#### Scenario: Confirmation
- **WHEN** the confirmation is shown
- **THEN** it says that the axes are written too and apply to every table in the ECU

#### Scenario: Not connected
- **WHEN** the Master is not streaming
- **THEN** the action is disabled

## ADDED Requirements

### Requirement: Writing settings reads first
Before writing settings the app SHALL read each line it will change twice from the ECU. It SHALL write
nothing when any read is missing, is not 16 integers or differs from the other, or when an edited field
is invalid. The written line SHALL be the read one with only the edited group's positions replaced.

#### Scenario: Other parameters kept
- **WHEN** acceleration is written and the ECU has another base pulse than the imported file
- **THEN** `#X02` is written with the ECU's base pulse, phase and RPM control values

#### Scenario: Line not answered
- **WHEN** `#X05` gets no valid answer
- **THEN** no line is written, including `#X02`, and an error toast says so

#### Scenario: Line already equal
- **WHEN** the line read already has the edited values
- **THEN** it is not written and counts as written

### Requirement: Settings are confirmed by reading back
After writing a settings line the app SHALL wait for the echo and read the line again, and SHALL
report success only when that answer equals what was sent. Confirmed lines SHALL update the ECU
reference.

#### Scenario: Not applied
- **WHEN** the read back differs from what was sent
- **THEN** an error toast names the line

#### Scenario: Writing does not save
- **WHEN** settings are written
- **THEN** `#D04` is not sent

### Requirement: Writing everything includes settings
"Gravar tudo na ECU" SHALL also write the edited settings groups. It SHALL read and check the settings
lines before writing any axis or table line.

#### Scenario: Settings check fails
- **WHEN** "Gravar tudo na ECU" cannot read `#X02`
- **THEN** nothing is written

### Requirement: Simulated settings
The simulator SHALL answer `#X01`, `#X02` and `#X05`, keep and echo what is written, and use the same
`#X02` for the engine phase.

#### Scenario: Phase survives
- **WHEN** the phase is inverted and then RPM control is written
- **THEN** the phase stays inverted
