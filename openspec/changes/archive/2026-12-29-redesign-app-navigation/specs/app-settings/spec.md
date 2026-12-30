# Spec Delta

## ADDED Requirements

### Requirement: Configurações destination
The "Ajustes" destination SHALL open the screen titled "Configurações", at its own route in the URL
fragment, and SHALL NOT require a map or any log.

#### Scenario: Opening from the navigation
- **WHEN** the user activates "Ajustes"
- **THEN** the Configurações screen is shown and "Ajustes" is marked as the current destination

#### Scenario: No prerequisites
- **WHEN** no map and no log have been imported
- **THEN** the Configurações screen is reachable and fully usable

#### Scenario: Opening the route directly
- **WHEN** the user opens the Configurações URL directly or reloads while on it
- **THEN** the screen renders after the session is restored, subject to no guard

## REMOVED Requirements

### Requirement: Configurações destination in the TopBar
**Reason**: The TopBar no longer exists.
**Migration**: See "Configurações destination".
