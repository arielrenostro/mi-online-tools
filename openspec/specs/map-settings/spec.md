# map-settings Specification

## Purpose

Defines the loose settings of the map (the sections of "Ajustes do motor") that share `#X` lines
with other ECU parameters: their fields, references, edit and validation.

## Requirements

### Requirement: Fields and their places
The app SHALL map the settings to the file lines as below and SHALL treat every other position of
those lines as not its own.

| Field | Line, position | Unit | Displayed value |
|---|---|---|---|
| Pulso base | `#X02`, 1 | us | file × 10 |
| Pulso de partida | `#X02`, 2 | us | file × 10 |
| Ângulo de injeção | `#X02`, 3 | ° APMS | file |
| Timer da bomba | `#X02`, 4 | x 0,1 s | file |
| Offset de ignição | `#X02`, 5 | ° | file |
| Dwell adicional | `#X02`, 6 | us | file |
| Shift Light | `#X02`, 7 | RPM | file |
| RPM Máximo | `#X02`, 8 | RPM | file |
| Hister. Max. RPM | `#X02`, 9 | RPM | file |
| Cut off in and out | `#X02`, 10 and 11 | RPM | file |
| Valor cilindro 1 | `#X02`, 12 | none | 0 Negativo, 1 Positivo, 2 Semi Sequencial |
| Divisor de velocidade | `#X02`, 13 | none | file |
| Nº Pulsos por Ciclo | `#X02`, 14 | none | file |
| dTPS Kick | `#X02`, 15 | % | file ÷ 10 |
| Nº Pulsos Kick | `#X02`, 16 | none | file |
| dTPS Const. | `#X05`, 9 | us x dTPS | file |
| dTPS Gatilho | `#X05`, 10 | ‰/s | file |
| Rápida × RPM, start and end | `#X05`, 11 and 12 | RPM | file |
| Rápida × Ângulo TPS, start and end | `#X05`, 13 and 14 | % | file ÷ 10 |
| dTPS Adic. Max. | `#X05`, 15 | us | file × 20 |
| Borda do sinal | `#X05`, 16 | none | 0 Negativo, 1 Positivo |
| Vel @ 3000 RPM, 1ª to 6ª gear | `#G02`, 1 to 6 | km/h | file |
| Rotação na Lenta | `#X01`, 1 to 8 | RPM | file |
| CLT of the idle table | `#X01`, 9 to 16 | °C | file − 273 |

The groups are: Injeção (positions 1, 3, 4, 10, 11 of `#X02`), Partida (2, 6 of `#X02`), Sensores
(5, 12 of `#X02` and 16 of `#X05`), Câmbio (13 of `#X02` and 1 to 6 of `#G02`), acceleration (`#X05`
9 to 15 and the three kick fields) and RPM control (the other rows).

#### Scenario: Sample map
- **WHEN** the file has `#X05;281;3266;20;300;281;3265;20;250;140;4;1500;5000;50;400;100;0`
- **THEN** dTPS Const. is 140 us x dTPS, dTPS Gatilho 4 ‰/s, the RPM ramp 1500 to 5000, the TPS ramp
  5 to 40 %, dTPS Adic. Max. 2000 us and Borda do sinal Negativo

#### Scenario: Gear speeds of the sample map
- **WHEN** the file has `#G02;20;39;57;75;95;0;0;0;100;100;100;100;100;100;0;0`
- **THEN** the speeds are 20, 39, 57, 75 and 95 km/h from 1ª to 5ª gear and 0 in 6ª

#### Scenario: Writing a gear speed
- **WHEN** the user changes the speed of 1ª gear and writes Câmbio
- **THEN** positions 7 to 16 of `#G02` keep what the ECU has

#### Scenario: File without G02
- **WHEN** the imported file has `#X02` and no `#G02`
- **THEN** Câmbio is not offered by that file and Partida still is

#### Scenario: Step of the maximum
- **WHEN** the user types 2030 us in dTPS Adic. Max.
- **THEN** the field becomes 2020

#### Scenario: Step of a pulse
- **WHEN** the user types 9405 us in Pulso base
- **THEN** the field becomes 9400

### Requirement: A group needs whole lines
A settings group SHALL exist in a source only when every line it uses is there with exactly 16
integers. The app SHALL NOT fill a missing line or value.

#### Scenario: File without X05
- **WHEN** the imported file has no `#X05` line
- **THEN** acceleration is not offered by that file and RPM control still is

### Requirement: References and edit
Each group SHALL have an ECU reference, a file reference and an edit with undo and redo, following the
rules of `map-reference` for tables. Settings SHALL NOT depend on the RPM and MAP axes.

#### Scenario: Reading over an edit
- **WHEN** RPM control has edits and is read from the ECU
- **THEN** only the ECU reference changes

#### Scenario: Axes change
- **WHEN** the ECU reference is discarded for a table because the axes changed
- **THEN** its settings groups stay

### Requirement: Field validation
A field SHALL be marked on the field itself, with the reason, when its value is invalid: negative,
above 100 % for a TPS percentage or dTPS Kick, a ramp start not below its end, or idle temperatures
not strictly increasing. Invalid values SHALL block writing and exporting.

#### Scenario: TPS above 100
- **WHEN** the user types 120 as the end of the TPS ramp
- **THEN** the field is marked and "Gravar na ECU" sends nothing, with a toast

#### Scenario: Ramp inverted
- **WHEN** the RPM ramp start is 5000 and the end is 1500
- **THEN** both fields are marked

### Requirement: Shift light warning
A Shift Light at or above RPM Máximo SHALL be marked on the field and SHALL NOT block anything.

#### Scenario: Shift light too high
- **WHEN** Shift Light is 6500 and RPM Máximo is 6300
- **THEN** the field shows a warning and writing is allowed

### Requirement: Choice fields
Borda do sinal SHALL be invalid when the value is neither 0 nor 1, and Valor cilindro 1 when it is
not 0, 1 or 2. The field SHALL NOT show an invalid value as one of the options.

#### Scenario: Unexpected value
- **WHEN** the file has 3 in position 12 of `#X02` and the user copies Sensores to the edit
- **THEN** Valor cilindro 1 is marked and writing Sensores sends nothing, with a toast

#### Scenario: Semi sequential
- **WHEN** the file has 2 in position 12 of `#X02`
- **THEN** Valor cilindro 1 shows "Semi Sequencial" and is not marked

### Requirement: Compensation curves
Each curve SHALL be a settings group made of one whole line, with the values in positions 1 to 8 and
the breakpoints in positions 9 to 16:

| Group | Line | Value | Breakpoint |
|---|---|---|---|
| Fuel motor temperature | `#F30` | file | file − 273 |
| Fuel air temperature | `#F31` | file | file − 273 |
| Fuel start | `#F32` | file | file − 273 |
| Dead time | `#F40` | file | file ÷ 10 |
| Ignition motor temperature | `#I30` | file | file − 273 |
| Ignition air temperature | `#I31` | file | file − 273 |
| Dwell | `#I40` | file | file ÷ 10 |

#### Scenario: One curve only
- **WHEN** the file has `#F30` and no `#F31`
- **THEN** the fuel motor temperature is offered and the air temperature is not

### Requirement: Curve validation
Breakpoints SHALL be strictly increasing, battery voltages SHALL be whole volts, and no value SHALL be
negative except the advance of the ignition curves. Invalid cells SHALL be marked
on the cell, with the reason, and SHALL block writing and exporting.

#### Scenario: Negative advance
- **WHEN** the user types -3 in an ignition temperature curve
- **THEN** the value is accepted

#### Scenario: Fractional voltage
- **WHEN** a battery point is 9.5 V
- **THEN** the cell is marked

#### Scenario: Temperatures out of order
- **WHEN** the third temperature is not above the second
- **THEN** the cell is marked and "Gravar na ECU" sends nothing, with a toast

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

### Requirement: Pedal response fields and places
The pedal response SHALL be one settings group made of the whole `#T03` line: positions 1 to 8 are
the throttle opening of "Modo 1" and 9 to 16 of "Modo 2", in %, as in the file. Without a reference,
both curves SHALL start as 0, 14, 28, 42, 57, 71, 85, 100.

#### Scenario: Sample line
- **WHEN** the file has `#T03;0;4;7;10;25;50;73;100;0;7;20;40;69;80;90;100`
- **THEN** Modo 1 is 0 to 100 through 4, 7, 10, 25, 50, 73 and Modo 2 through 7, 20, 40, 69, 80, 90

#### Scenario: From nothing
- **WHEN** nothing is loaded and the user opens "Acelerador"
- **THEN** both curves are linear and nothing is being edited

#### Scenario: File without T03
- **WHEN** the imported file has no `#T03`
- **THEN** the pedal response is not offered by that file

### Requirement: Pedal response validation
A throttle value below 0 or above 100 SHALL be marked on the cell and SHALL block writing and
exporting. A value below the previous one of the same curve SHALL be marked as a warning and SHALL
NOT block anything.

#### Scenario: Above 100
- **WHEN** the user types 120
- **THEN** the cell is marked and "Gravar na ECU" sends nothing, with a toast

#### Scenario: Descending curve
- **WHEN** the third point of Modo 2 is below the second
- **THEN** the cell shows a warning and writing is allowed
