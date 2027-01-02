# Spec Delta

## MODIFIED Requirements

### Requirement: Former settings addresses
`/mapa/aceleracao`, `/mapa/rotacao` and any address under `/mapa/motor` SHALL redirect to
`/mapa/motor`.

#### Scenario: Bookmark
- **WHEN** the user opens `#/mapa/rotacao` or `#/mapa/motor/sensores`
- **THEN** the app shows `#/mapa/motor`
