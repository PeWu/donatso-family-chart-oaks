# Changelog

## [0.1.11] - 2026-12-27

- Add localized UI, settings, manifest metadata, export language tagging, and plugin descriptions for 13 additional languages (15 locales total).
- Refine plugin description wording and formatting for clarity.

## [0.1.10] - 2026-12-23

- Use the same solid selection outline for a selected root person as for other selected people, removing the dashed SVG border and extra HTML inset ring for consistency with other OAKS plugins.

## [0.1.9] - 2026-12-23

- Switch the selected card outline and halo to the shared neutral OAKS selection theme tokens while keeping keyboard focus outlines and accents blue.
- Upgrade to @oaksjs/plugin 0.1.10.

## [0.1.8] - 2026-12-22

- Upgrade to @oaksjs/plugin 0.1.9 and @oaksjs/devtools 0.3.4, avoid mixing parents across unions, and decouple init readiness from data fetches.
- Prevent stale family charts from being exported or redisplayed after failed navigation.
- Highlight selected roots, preserve zoom on display changes and separate touch controls from the selection bar.
- Keep parents from one recorded family together, flag omitted links and list distinct marriage years for repeated unions.

## [0.1.7] - 2026-12-21

- Prevent pan-drag releases over mini-tree icons or person cards from accidentally selecting or re-rooting
- Widen card spacing so long place names ellipsize cleanly and marriage-year labels never overlap card borders
- Improve dark-mode card text contrast, strengthen selected-card outlines, and remove double focus rings on HTML cards
- Keep cosmetic display toggles fast without redundant remote refetches, and strip interactive controls from live SVG exports
- Show a centered loading message, a clear not-found state, localized off-graph selection labels, and full cleanup on unmount

## [0.1.6] - 2026-12-20

- Harden card rendering against untrusted person IDs by mapping individuals to safe synthetic internal IDs (`p0`, `p1`, …)
- Route mini-tree clicks through `promoteToRoot`, guard duplicate-branch double-clicks, and render crisp `--oaks-accent` outlines on selected SVG cards
- Catch non-`CANCELLED` query errors with an in-pane error state, rebuild remote neighborhoods cleanly, guard `0×0` resizes, and preserve camera on locale change
- Adopt `@oaksjs/plugin@^0.1.6` helpers (`isPartialSubgraph`, `createCanvasToolbar` `onCenter`, `sanitizeCssColor`, `isColorDark`, `autoMountPlugin`), validate export formats early, and fix marriage label escaping and Polish wording

## [0.1.5] - 2026-12-20

- Wire zoom helpers (`updateTreeWithPosition`, `centerMainPreservingZoom`), preserve camera on locale change, and eliminate `translate(undefined, undefined)` SVG errors
- Unblock `onInit` by running portrait hydration in the background, prioritize root and visible tree nodes, and resolve off-graph selected person names via `getPeople`
- Adopt `@oaksjs/plugin@^0.1.5` (`mergeSettings`), polish HTML card focus/duplicate-hover outlines, add `PLUGIN_README.pl.md`, and add protocol lifecycle tests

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
