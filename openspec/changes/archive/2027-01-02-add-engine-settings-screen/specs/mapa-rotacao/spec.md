# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Rotação tab`
- TO: `### Requirement: Rotação section`

## MODIFIED Requirements

### Requirement: Rotação section
"Ajustes do motor" SHALL have a "Rotação" section at `/mapa/motor/rotacao`, with Shift Light, RPM
Máximo and Hister. Max. RPM (RPM) and the table "Rotação na Lenta × CLT" with 8 editable temperatures
in °C and 8 editable RPM. On a wide screen the table SHALL have a "CLT" and an "RPM" row with one
column per point; on a narrow one it SHALL be transposed into two columns, "CLT" and "RPM", with one
row per point.

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** the table has the columns "CLT (°C)" and "RPM" and 8 rows

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** the section shows 6100, 6300, 5 and the idle speeds 1200 to 820 for -20 to 120 °C

### Requirement: Reference and actions as in Ac. Rápida
The section SHALL show the reference beside differing values and offer the same actions and states as
the Ac. Rápida section.

#### Scenario: Idle value differs
- **WHEN** the idle RPM at 20 °C differs from the reference
- **THEN** the cell shows the reference value and tapping it copies only that value
