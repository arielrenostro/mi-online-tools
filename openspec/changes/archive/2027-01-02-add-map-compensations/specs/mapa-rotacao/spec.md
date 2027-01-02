# Spec Delta

## MODIFIED Requirements

### Requirement: Rotação section
"Ajustes do motor" SHALL have a "Rotação" section at `/mapa/motor/rotacao`, with Shift Light, RPM
Máximo and Hister. Max. RPM (RPM) and the curve "Rotação na Lenta × CLT" with 8 editable temperatures
in °C and 8 editable RPM. The curve SHALL follow `design-system`: a vertical table with the columns
"CLT" and "RPM" at every width, with the graph at its right, or below it when there is no room.

#### Scenario: Wide screen
- **WHEN** the screen is wide
- **THEN** the table has 8 rows and the graph is at its right

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** the table comes first and the graph is below it

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** the section shows 6100, 6300, 5 and the idle speeds 1200 to 820 for -20 to 120 °C

## ADDED Requirements

### Requirement: Idle curve tools
The idle curve SHALL offer the adjustment and the interpolation on its temperature and RPM columns,
with the selection and keyboard of `heatmap-editing`.

#### Scenario: Interpolating
- **WHEN** the user selects the 8 RPM values and taps "Interpolar"
- **THEN** the six inner values are interpolated and one undo restores them
