# Spec Delta

## ADDED Requirements

### Requirement: Live entry card
The Home screen SHALL present an "Ao vivo" card that is always enabled, whatever data was imported.

#### Scenario: Nothing imported
- **WHEN** the user opens the Home screen with no map and no logs
- **THEN** the "Ao vivo" card is enabled and clicking it navigates to `/live`
