# navigation-guards Specification

## Purpose
Defines the app's route structure, and the prerequisite guards that protect routes needing a
map or active logs. The navigation chrome itself is `app-shell`.

## Requirements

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

### Requirement: Map prerequisite guard
The map items of Combustível and Ignição and the Lambda tab SHALL each require their own table in the
edit or in a reference; without it they SHALL render a notice with a link to the Arquivo tab instead of
their content. The Arquivo tab (`/mapa/arquivo`) SHALL NOT have this requirement, and the Mapa tab bar
and the item menu SHALL remain visible regardless of what is loaded.

#### Scenario: Accessing Mapa without a map
- **WHEN** the user navigates to `/mapa/ve`, `/mapa/ignition` or `/mapa/lambda` with nothing imported
  or read
- **THEN** the route renders a "no map loaded" notice with a link to `/mapa/arquivo`, the URL does
  not change, and the Mapa tab bar is still shown

#### Scenario: Table not loaded
- **WHEN** no source and no edit has the VE table and the user navigates to `/mapa/ve`
- **THEN** the route renders a notice that the VE table is not loaded, with a link to the Arquivo tab

#### Scenario: Arquivo tab has no prerequisite
- **WHEN** the user navigates to `/mapa/arquivo` without a map imported
- **THEN** the tab renders normally, acting as the entry point for importing a map

#### Scenario: Map removed while on Eficiência Volumétrica
- **WHEN** the map becomes unavailable while the user is on `/mapa/ve`
- **THEN** the route shows the same "no map loaded" notice instead of its content

### Requirement: Active-log prerequisite guard
The Dashboard, Gráficos, Dados, Dinamômetro, and XY routes SHALL each individually require at least one
active log, redirecting to the Logs tab otherwise; the Logs tab itself has no such requirement.

#### Scenario: Accessing Dashboard/Charts/Data with no active logs
- **WHEN** the user navigates to `/datalog/dashboard`, `/datalog/charts`, or `/datalog/data` with
  zero active logs
- **THEN** the app redirects to `/datalog/logs`

#### Scenario: Accessing Dinamômetro with no active logs
- **WHEN** the user navigates to `/datalog/dyno` with zero active logs
- **THEN** the app redirects to `/datalog/logs`

#### Scenario: Accessing XY with no active logs
- **WHEN** the user navigates to `/datalog/xy` with zero active logs
- **THEN** the app redirects to `/datalog/logs`

#### Scenario: Logs tab has no prerequisite
- **WHEN** the user navigates to `/datalog/logs` with no logs imported
- **THEN** the tab renders normally, acting as the entry point for importing logs

### Requirement: Guards wait for session restore before redirecting
A guard SHALL show a restoring indicator instead of evaluating its prerequisite while the session
is still being restored, to avoid redirecting away from data that is about to be restored.

#### Scenario: Reloading a guarded route
- **WHEN** the user reloads the browser on a guarded route while session restore is still in
  progress
- **THEN** the guard shows a restoring indicator instead of redirecting, then evaluates its
  prerequisite once restore completes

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

### Requirement: Datalog tab order
The Datalog screen's tab bar SHALL list its tabs, from left to right, in this order: Logs, Dados,
Dashboard, Gráficos, XY, Dinamômetro. The order SHALL NOT depend on whether logs are loaded, and the
routes and guards of each tab are unaffected by it.

#### Scenario: Viewing the Datalog tab bar
- **WHEN** the user opens any Datalog tab
- **THEN** the tab bar shows Logs, Dados, Dashboard, Gráficos, XY and Dinamômetro in that order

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

### Requirement: A missing table can be read from the ECU
The notice shown for a table that is not loaded SHALL also offer "Ler da ECU" for that table, besides
the link to the Arquivo tab.

#### Scenario: Reading from the notice
- **WHEN** the user opens `/mapa/ignition` without the table and taps "Ler da ECU"
- **THEN** the axes and ignition lines are read and the tab shows the table, with no navigation

### Requirement: Settings tabs prerequisite
Each section under `/mapa/motor` SHALL require its settings group in the edit or in a reference;
without it the section SHALL render a notice with a link to the Arquivo tab and "Ler da ECU", keeping
the section navigation.

#### Scenario: Group not loaded
- **WHEN** the user opens `/mapa/motor/rotacao` without the group
- **THEN** the notice offers the link and the reading, and the URL does not change

### Requirement: Former settings addresses
`/mapa/aceleracao` and `/mapa/rotacao` SHALL redirect to the section of the same name under
`/mapa/motor`.

#### Scenario: Bookmark
- **WHEN** the user opens `#/mapa/rotacao`
- **THEN** the app shows `#/mapa/motor/rotacao`

### Requirement: Curve routes
The curves SHALL be at `/mapa/ve/clt`, `/mapa/ve/iat`, `/mapa/ve/partida`, `/mapa/ve/tempo-morto`,
`/mapa/ignition/clt`, `/mapa/ignition/iat` and `/mapa/ignition/dwell`. Each SHALL require only its own
curve in the edit or in a reference; without it it SHALL show a notice with a link to the Arquivo tab
and "Ler da ECU".

#### Scenario: Curve without the table
- **WHEN** only `#F30` is loaded and the user opens `/mapa/ve/clt`
- **THEN** the curve is shown
