# ecu-map-write Specification

## Purpose

Writes the edited map to the ECU RAM and, as a separate action, saves the RAM to the ECU memory.

## Requirements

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

### Requirement: Each line is confirmed
A line SHALL count as written only when the ECU echoes the same values. The app SHALL report the lines
not confirmed, and SHALL NOT send table lines after an axis line that was not confirmed.

#### Scenario: A table line without echo
- **WHEN** one VE line is not echoed
- **THEN** the other lines are still sent and the app names the one that failed

#### Scenario: An axis without echo
- **WHEN** an axis line is not echoed
- **THEN** no table line is sent and the user is told

#### Scenario: Connection lost
- **WHEN** the connection drops during a write
- **THEN** the user is told that the writing did not finish

### Requirement: ECU reference follows a write
Confirmed lines SHALL update the ECU reference. The edit SHALL NOT change.

#### Scenario: After writing
- **WHEN** all VE lines are confirmed
- **THEN** the ECU reference shows the written VE

### Requirement: Saving to the ECU memory
The Geral tab SHALL offer "Salvar na memória" next to the write action, separate from it; the VE,
Ignição and Lambda tabs SHALL NOT offer it. After a
confirmation saying that everything in the ECU RAM is saved, including a phase inversion, it sends
`#D04`. It SHALL report success only when the ECU echoes it.

#### Scenario: Writing does not save
- **WHEN** the map is written
- **THEN** `#D04` is not sent

#### Scenario: Echo received
- **WHEN** the user confirms and the ECU echoes `#D04`
- **THEN** the app says the memory was saved

#### Scenario: No echo
- **WHEN** the ECU does not answer
- **THEN** the app says the save was not confirmed

### Requirement: Simulated writing
The simulator SHALL keep written lines, echo them and echo `#D04`.

#### Scenario: Reading back
- **WHEN** VE is written and then read in the simulator
- **THEN** the written values come back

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

### Requirement: Writing a curve
"Gravar na ECU" on a curve SHALL follow "Writing settings reads first" and "Settings are confirmed by
reading back" for its line only, with no axes. The simulator SHALL keep and echo the curve lines.

#### Scenario: Writing one curve
- **WHEN** two curves are edited and the user writes on one of them
- **THEN** only its line is written

### Requirement: Writing boost
"Gravar na ECU" on a Boost item SHALL follow "Writing settings reads first" and "Settings are
confirmed by reading back" for all the lines of its group, with no axes. "Por marcha" SHALL write
`#G03` to `#G08` and "Overboost" `#G02` and `#X08`, even though the official software sends them only when writing everything. The
simulator SHALL keep and echo these lines.

#### Scenario: Writing the targets
- **WHEN** one target of 3ª gear changed and the user writes
- **THEN** `#G05` is written and the lines already equal to the ECU are not

#### Scenario: Gear speeds kept
- **WHEN** "Overboost" is written and the ECU has other gear speeds than the imported file
- **THEN** positions 1 to 6 of `#G02` keep what the ECU has
