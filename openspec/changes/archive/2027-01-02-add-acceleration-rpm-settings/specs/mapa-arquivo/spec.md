# Spec Delta

## MODIFIED Requirements

### Requirement: Arquivo tab in Mapa
The Mapa section SHALL provide a tab labeled "Geral" (the Arquivo tab of these specs), routed at `/mapa/arquivo`, listed before Eficiência Volumétrica, Ignição,
Lambda, Ac. Rápida and Rotação in the tab bar. The tab SHALL be reachable whether or not a map is
loaded, and SHALL be the only place that offers import, replace, export and removal of the map.

#### Scenario: Tab order
- **WHEN** the user opens any Mapa route
- **THEN** the tab bar lists Geral, Eficiência Volumétrica, Ignição, Lambda, Ac. Rápida and Rotação,
  in that order, and no separate actions menu is present in the tab bar

#### Scenario: Opening the tab without a map
- **WHEN** no map is loaded and the user navigates to `/mapa/arquivo`
- **THEN** the tab renders normally, showing the empty state described below, instead of
  redirecting or showing a prerequisite notice

#### Scenario: Reloading on the tab
- **WHEN** the user reloads the browser while on `/mapa/arquivo`
- **THEN** the app loads on the same route and, once session restore completes, the tab reflects
  the restored map (or the empty state if there is none)

#### Scenario: Name in messages
- **WHEN** another screen links to or mentions this tab
- **THEN** it calls it "Geral"

## ADDED Requirements

### Requirement: Settings groups in the Geral tab
"Ac. Rápida" and "Rotação" SHALL appear as items of the import selection and as rows of "O que está
carregado", and "Copiar para a edição", "Ler tudo da ECU", "Gravar tudo na ECU" and "Remover mapa"
SHALL include them.

#### Scenario: Importing only acceleration
- **WHEN** the user selects only "Ac. Rápida" in the import dialog
- **THEN** only that group of the file reference changes

#### Scenario: Removing
- **WHEN** the map is removed
- **THEN** both groups are discarded with it
