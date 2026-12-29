# Spec Delta

## ADDED Requirements

### Requirement: Live route is not guarded
The app SHALL offer the `/live` route from the TopBar, with no prerequisite.

#### Scenario: Opening with no data
- **WHEN** the user activates "Ao vivo" with no map and no logs
- **THEN** the live section opens

### Requirement: TopBar fits a phone screen
The TopBar SHALL keep every entry reachable on a screen 360 px wide, without horizontal scrolling of
the page.

#### Scenario: Narrow screen
- **WHEN** the app is shown on a 360 px wide screen
- **THEN** all TopBar entries are visible and tappable and the page does not scroll sideways
