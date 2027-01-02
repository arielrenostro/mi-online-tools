# Spec Delta

## ADDED Requirements

### Requirement: Writing a curve
"Gravar na ECU" on a curve SHALL follow "Writing settings reads first" and "Settings are confirmed by
reading back" for its line only, with no axes. The simulator SHALL keep and echo the curve lines.

#### Scenario: Writing one curve
- **WHEN** two curves are edited and the user writes on one of them
- **THEN** only its line is written
