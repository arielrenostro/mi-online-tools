# Spec Delta

## MODIFIED Requirements

### Requirement: Clipboard copy and paste
The table SHALL support copying the current selection as tab-separated values compatible with
spreadsheet software, and pasting such values back starting at the selection anchor.

#### Scenario: Copying a selection
- **WHEN** the user copies a rectangular selection
- **THEN** the clipboard receives the values as tab-separated rows, in the same visual order shown
  on screen (top to bottom, left to right)

#### Scenario: Pasting values
- **WHEN** the user pastes tab-separated values with a cell selected as the anchor
- **THEN** the values are written starting at the anchor, extending down and right to match the
  pasted shape, each cell validated/clamped individually

#### Scenario: Comma as the decimal separator
- **WHEN** the user pastes `0,85`, as copied from a spreadsheet in Portuguese
- **THEN** the value is read as 0.85
