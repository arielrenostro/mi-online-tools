# Spec Delta

## MODIFIED Requirements

### Requirement: Rotação section
The "Ajustes do motor" screen SHALL show Shift Light, RPM Máximo and Hister. Max. RPM (RPM) and the
curve "Rotação na Lenta × CLT" with 8 editable temperatures in °C and 8 editable RPM. The curve SHALL
follow `design-system`: a vertical table with the columns "CLT" and "RPM" at every width, with the
graph at its right, or below it when there is no room.

#### Scenario: Wide screen
- **WHEN** the screen is wide
- **THEN** the table has 8 rows and the graph is at its right

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** the table comes first and the graph is below it

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** the blocks show 6100, 6300, 5 and the idle speeds 1200 to 820 for -20 to 120 °C
