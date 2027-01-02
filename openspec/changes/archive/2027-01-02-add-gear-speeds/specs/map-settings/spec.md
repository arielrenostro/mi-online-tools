# Spec Delta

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
