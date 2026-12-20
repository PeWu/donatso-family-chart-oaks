# Changelog

## [0.1.4] - 2026-12-20

- Add keyboard navigation (`Tab`/`Enter`/`Space`) on person cards, capture-phase double-click re-rooting, and localized `N.N.` fallback
- Adopt `@oaksjs/plugin@^0.1.4` chrome/theme helpers, preserve camera on avatar hydration, and fix light-mode HTML card outlines
- Fix export background contrast, add cycle/>2-parent guards, complete `onDestroy()` cleanup, and expand Vitest tests

## [0.1.3] - 2026-12-20

- Fix selected person card styling so SVG text no longer inherits a blue stroke outline

## [0.1.2] - 2026-12-20

- Fix erratic zoom in/out when clicking individuals
- Single-click selects a person; double-click or the bottom-left selection pill re-roots the chart
- Move pan/zoom controls to the bottom-right toolbar (−, ⤢, +, ⌖) and add ResizeObserver auto-refit
- Adopt `--oaks-*` light/dark tokens, dismissible top-left partial-source banner, Sentence-case settings, and Polish manifest metadata

## [0.1.0] - 2026-12-16

- Initial standalone OAKS v1 release wrapping donatso/family-chart
- Supports SVG and HTML card styles, vertical and horizontal orientations, portrait avatars, marriage year labels, sibling views, duplicate-branch toggles, light/dark themes, EN/PL localization, and SVG/PNG/printable HTML exports
