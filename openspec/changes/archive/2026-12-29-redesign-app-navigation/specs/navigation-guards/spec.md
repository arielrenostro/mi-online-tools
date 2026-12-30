# Spec Delta

## ADDED Requirements

### Requirement: Screen routes
Início SHALL be at `/`, Telemetria at `/telemetria`, Painéis at `/telemetria/paineis`, ECU at `/ecu`
and Ajustes at `/settings`; Mapas and Datalog keep `/mapa` and `/datalog`. Telemetria, Painéis, ECU
and Ajustes SHALL have no prerequisite.

#### Scenario: Opening Painéis with no data
- **WHEN** the user opens `/telemetria/paineis` with no map, no logs and no connection
- **THEN** the screen opens

#### Scenario: Former live URL
- **WHEN** the user opens `#/live`
- **THEN** the app redirects to `#/telemetria/paineis`

## MODIFIED Requirements

### Requirement: Route structure and index redirects
The Mapa and Datalog sections SHALL each redirect their index route to the tab the user was last on
in that section (or to a default sub-route when there is none), and the primary navigation SHALL remain
visible across every route, except in immersive mode (see `app-shell`).

#### Scenario: Visiting the Mapa index
- **WHEN** the user navigates to `/mapa` and has not opened any Mapa tab before
- **THEN** the app redirects to `/mapa/ve`

#### Scenario: Visiting the Datalog index
- **WHEN** the user navigates to `/datalog` and has not opened any Datalog tab before
- **THEN** the app redirects to `/datalog/logs`

#### Scenario: Returning to a section reopens the tab last used there
- **WHEN** the user was on a Datalog tab (for example XY), moved to Mapas or Início, and opens
  Datalog from the Telemetria screen
- **THEN** the app opens `/datalog/xy`, and likewise the Mapas destination reopens the Mapa tab
  last used

#### Scenario: Legacy Tuning URLs
- **WHEN** the user opens a route under the former `#/tuning` prefix (for example `#/tuning/ve`)
- **THEN** the app redirects to `#/mapa`, which in turn redirects to the Mapa tab last used (by
  default `#/mapa/ve`)

### Requirement: No automatic navigation
The app SHALL never change the current route on its own, except for the index redirects defined
above.

#### Scenario: Importing a map does not navigate
- **WHEN** the user imports a map while on Início
- **THEN** the app stays on Início; navigating to Mapas requires an explicit action

### Requirement: Routes are addressed in the URL fragment
Every route of the app SHALL be addressed by the URL fragment (the part after `#`), so that the
host only ever needs to serve the app's entry document at the site root. The route structure,
guards and index redirects defined in this capability SHALL behave identically regardless of
whether the route was reached by in-app navigation, by opening its URL directly, or by reloading.

#### Scenario: Opening a route URL directly
- **WHEN** the user opens `https://<host>/#/datalog/charts` in a new tab on a static host that
  serves only the site root
- **THEN** the app loads and renders the Gráficos route (subject to the active-log guard) instead
  of a server error

#### Scenario: Reloading on a route
- **WHEN** the user reloads the browser while on `https://<host>/#/mapa/ve`
- **THEN** the app loads again on the same route and the usual session restore and guards apply

#### Scenario: In-app navigation updates the fragment
- **WHEN** the user navigates from Telemetria to Datalog
- **THEN** the address bar shows `#/datalog/logs` after the index redirect, with the path part of
  the URL unchanged

#### Scenario: Site root without a fragment
- **WHEN** the user opens `https://<host>/` with no fragment
- **THEN** Início is shown

#### Scenario: Index redirects still apply
- **WHEN** the user opens `https://<host>/#/mapa` or `https://<host>/#/datalog`
- **THEN** the app redirects to `#/mapa/ve` or `#/datalog/logs` respectively

## REMOVED Requirements

### Requirement: Global navigation affordances
**Reason**: The TopBar no longer exists.
**Migration**: Início is a primary destination; see app-shell.

### Requirement: Live route is not guarded
**Reason**: The live section became Painéis.
**Migration**: See "Screen routes".

### Requirement: TopBar fits a phone screen
**Reason**: The TopBar no longer exists.
**Migration**: See "Navigation bar adapts to the screen" in app-shell.
