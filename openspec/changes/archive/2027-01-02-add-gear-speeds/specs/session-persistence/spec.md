# Spec Delta

## ADDED Requirements

### Requirement: Gear speeds of saved maps
For a map saved before the gear speeds existed, each saved Câmbio SHALL get them from the `#G02` line
of its source and SHALL be dropped when there is none. Unlike a new group, a saved Câmbio edit SHALL
keep its divisor and get the speeds of the saved base file, or else of the lines read from the ECU,
and SHALL be dropped when neither has `#G02`.

#### Scenario: Edit of the divisor
- **WHEN** the app starts after the update with a map imported from a complete file and an edited
  divisor
- **THEN** the edit keeps the divisor and shows the speeds of the file

#### Scenario: Map read from the ECU
- **WHEN** the saved map has a Câmbio read from the ECU before the update and no file
- **THEN** Câmbio is not in the ECU reference until it is read again
