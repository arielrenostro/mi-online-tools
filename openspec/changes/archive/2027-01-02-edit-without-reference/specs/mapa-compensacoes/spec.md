# Spec Delta

## MODIFIED Requirements

### Requirement: Reference of a curve
A curve SHALL show the chosen reference as a dashed line on the graph and the reference value beside a
differing cell, with no collapsible reference section. With no edit, the curve SHALL start from what `map-reference` defines, editable.

#### Scenario: Only read from the ECU
- **WHEN** the curve was read and nothing copied
- **THEN** the reference values are shown editable and changing one creates the edit
