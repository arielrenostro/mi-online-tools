# Spec Delta

## MODIFIED Requirements

### Requirement: Feedback after generating, without navigation
After a run is generated the app SHALL show a confirmation toast, always in the top-right corner of the
screen (below the title bar) whatever the route, with a "Ver em Eficiência Volumétrica" action, and SHALL mark the "Mapas"
destination with an indicator until the user opens the Eficiência Volumétrica tab. It SHALL NOT navigate on its own.

#### Scenario: Generating from the Gráficos tab
- **WHEN** the user generates a run while on the Gráficos tab
- **THEN** a toast confirms the run, the user stays on the Gráficos tab, and the Mapas destination
  shows the indicator

#### Scenario: Toast position
- **WHEN** any toast is shown, on any route
- **THEN** it appears in the top-right corner, below the title bar, and never at the bottom

#### Scenario: Following the toast action
- **WHEN** the user activates "Ver em Eficiência Volumétrica" in the toast
- **THEN** the app navigates to the Eficiência Volumétrica tab with the new run selected

#### Scenario: Opening the Eficiência Volumétrica tab clears the indicator
- **WHEN** the user opens the Eficiência Volumétrica tab by any means
- **THEN** the Mapas indicator disappears
