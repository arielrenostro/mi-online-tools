# Spec Delta

## ADDED Requirements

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
