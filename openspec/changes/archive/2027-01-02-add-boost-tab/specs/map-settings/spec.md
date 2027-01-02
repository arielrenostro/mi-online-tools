# Spec Delta

## ADDED Requirements

### Requirement: Boost fields and places
The app SHALL map the boost settings to the file lines as below and SHALL treat every other position
of those lines as not its own.

| Field | Line, position | Displayed value |
|---|---|---|
| Target pressure, N+1ª to 6ª gear, RPM 1 to 16 | `#G03` to `#G08`, 1 to 16 | file |
| Overboost, N+1ª to 6ª gear | `#G02`, 9 to 14 | file |
| Pressão overboost, RPM 1 to 16 | `#X08`, 1 to 16 | file |
| Pressão normal, RPM 1 to 16 | `#X09`, 1 to 16 | file |
| Freq. da Válvula | `#X10`, 1 | position in the list, 1 = 50,0 Hz |
| TPS Contr. Boost (%) | `#X10`, 2 | file ÷ 10 |
| Ganho P | `#X10`, 3 | file |
| Ganho I | `#X10`, 4 | file ÷ 3,2768, rounded; stored as value × 3,2768, rounded |
| Máx. Ação de I | `#X10`, 5 | file × Ganho I ÷ 500, rounded; stored as value × 500 ÷ Ganho I, rounded |
| Max. Pressão | `#X10`, 6 | file |

The groups are: Pressão por marcha (`#G03` to `#G08`), Pressão por rotação (`#X09`), Overboost (9 to
14 of `#G02` and `#X08`) and Controle de boost (1 to 6 of `#X10`). Changing Ganho I SHALL keep the displayed Máx.
Ação de I.

#### Scenario: Gains of the sample map
- **WHEN** the file has `#X10;4;270;80;49;3333;170;0;0;365;368;373;3;383;0;0;0`
- **THEN** Ganho I is 15 and Máx. Ação de I is 100

#### Scenario: Changing the I gain
- **WHEN** Ganho I is 15, Máx. Ação de I is 100 and the user types 17 in Ganho I
- **THEN** Máx. Ação de I stays 100 and positions 4 and 5 are 56 and 2941

#### Scenario: Shared line
- **WHEN** overboost and a gear speed were both edited and everything is written
- **THEN** `#G02` gets both and keeps its other positions

### Requirement: Boost validation
Boost values SHALL NOT be negative, and a pressure per RPM SHALL be at most 9999. Ganho I SHALL be
from 1 to 1000, Ganho P at most 500, Máx. Ação de I at most 1500 and TPS Contr. Boost at most 100 %.
Invalid values SHALL be marked on the field or cell and SHALL block writing and exporting.

#### Scenario: Zero I gain
- **WHEN** the user types 0 in Ganho I
- **THEN** the field is marked and "Gravar na ECU" sends nothing, with a toast

#### Scenario: Unknown valve frequency
- **WHEN** position 1 of `#X10` is 0 or above 10
- **THEN** the frequency is marked and shows none of the options
