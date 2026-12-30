# Spec Delta

## ADDED Requirements

### Requirement: Read everything from the ECU
The Arquivo tab SHALL offer "Ler tudo", with or without a loaded map.

#### Scenario: No map loaded
- **WHEN** the user taps "Ler tudo" with no map loaded and the reading succeeds
- **THEN** the map is loaded from the ECU, without a file

### Requirement: Exporting a map without a base file
When the loaded map has no lines other than axes and tables, exporting SHALL warn that the file is
not a complete MasterInjection map and SHALL export it if the user confirms.

#### Scenario: Map read only from the ECU
- **WHEN** the user exports a map that was only read from the ECU
- **THEN** the app warns that other parameters are missing, and on confirmation downloads the axes and
  the loaded tables
