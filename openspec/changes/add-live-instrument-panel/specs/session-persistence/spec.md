## ADDED Requirements

### Requirement: Dashboard choices persist
The app SHALL persist, across reloads, the active dashboard of each orientation and the graph time
window. A missing or unreadable value SHALL fall back to the first dashboard and to 30 seconds,
without an error.

#### Scenario: Reload
- **WHEN** the user reloads after leaving Painéis on "Gráficos"
- **THEN** Painéis opens on "Gráficos" in that orientation
