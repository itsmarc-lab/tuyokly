# Changelog

Notable changes are recorded by release. GitHub Releases provide publication
dates and release notes.

## [1.0.0] - Initial release

### Added

- Violet, responsive loading skeleton with reduced-motion support.
- Wheel, Slider and Slot reel draws with sound and supported-device vibration.
- Prize and entry management, keyboard and drag-and-drop ordering, and help.
- Winner history with prize trophies, draw-order badges, redraw and TXT/CSV
  exports, plus delete confirmations.
- Offline installation, local persistence, sample data, privacy and terms.

### Changed

- Renamed the app to Tuyokly and refreshed its responsive layout.
- New prize and entry names use a 20-code-unit limit. Existing saved names remain.

### Migration

- Legacy text-only winner history is cleared on upgrade to support structured
  prize and sequence badges. Entries and prizes are not cleared.
