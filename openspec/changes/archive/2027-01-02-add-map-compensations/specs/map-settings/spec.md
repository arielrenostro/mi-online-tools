# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
| Rotação na Lenta | `#X01`, 1 to 8 | RPM | file |
| CLT of the idle table | `#X01`, 9 to 16 | °C | file − 273 |

The groups are: Injeção (positions 1, 3, 4, 10, 11 of `#X02`), Partida (2, 6 of `#X02`), Sensores
(5, 12 of `#X02` and 16 of `#X05`), Outros (13 of `#X02`), acceleration (`#X05` 9 to 15 and the three
kick fields) and RPM control (the other rows).

#### Scenario: Sample map
- **WHEN** the file has `#X05;281;3266;20;300;281;3265;20;250;140;4;1500;5000;50;400;100;0`
- **THEN** dTPS Const. is 140 us x dTPS, dTPS Gatilho 4 ‰/s, the RPM ramp 1500 to 5000, the TPS ramp
  5 to 40 %, dTPS Adic. Max. 2000 us and Borda do sinal Negativo

#### Scenario: Step of the maximum
- **WHEN** the user types 2030 us in dTPS Adic. Max.
- **THEN** the field becomes 2020

#### Scenario: Step of a pulse
- **WHEN** the user types 9405 us in Pulso base
- **THEN** the field becomes 9400
