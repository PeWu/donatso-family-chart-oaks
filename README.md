# Donatso Family Chart (`donatso-family-chart-oaks`)

Interactive D3.js family tree chart plugin for [OAKS v1](https://github.com/PeWu/oaks), powered by [donatso/family-chart](https://github.com/donatso/family-chart) (ISC).

![Donatso Family Chart screenshot](assets/screenshot.png)

## Plugin Manifest

Load this plugin in any OAKS v1 shell using its versioned manifest URL:

- **v0.1.10 manifest:** https://pewu.github.io/donatso-family-chart-oaks/v0.1.10/manifest.json

## Features

- **Smooth animated navigation & keyboard support:** Single-click (or `Space`) any person card to select them for sibling panes, double-click (or `Enter` / the selection pill) to smoothly re-root the tree around them, with Zoom, Fit, and Center viewport controls
- **4 card styles & 2 orientations:** Vector Cards (SVG), Card + Circle Avatar, Circle Avatar, and Compact Rectangle in vertical or horizontal layout
- **Configurable genealogy depth:** Independent ancestor and descendant generation limits, optional sibling display, duplicate-branch toggles, mini-tree indicators, marriage year labels, and portrait avatars
- **Interactive themes & exports:** Light/dark theme support, EN/PL localization, bounded remote neighborhood queries, and standalone SVG, PNG, and printable HTML exports
- **Zero-egress offline bundle:** Runs inside `<iframe sandbox="allow-scripts">` with zero external network requests

## Development

```bash
pnpm install
pnpm dev          # Launch OAKS Dev Shell at http://127.0.0.1:4173/
pnpm typecheck    # Strict TypeScript check
pnpm test         # Run Vitest unit tests
pnpm build        # Bundle dist/plugin.js & emit assembled dist/manifest.json
pnpm validate     # Validate dist/manifest.json schema, SHA-256 & 3 MB size budget
```

## Releases

Pushing a version tag matching `package.json#version` (for example `v0.1.0`) triggers `.github/workflows/release.yml`, which:

1. Formats, typechecks, tests, bundles (`oaks pack --manifest-out dist/manifest.json --bundle-url ...`), and validates `dist/plugin.js` and `dist/manifest.json`.
2. Attaches a GitHub Artifact Attestation (SLSA Build Provenance) via `actions/attest-build-provenance`.
3. Publishes an immutable versioned copy of `plugin.js` and `manifest.json` to GitHub Pages (`https://pewu.github.io/donatso-family-chart-oaks/<tag>/plugin.js`).

## License

Apache-2.0 — see [LICENSE](LICENSE) and [NOTICE](NOTICE). Bundles [family-chart](https://github.com/donatso/family-chart) (ISC, Copyright © Donat Soric) and [D3.js](https://d3js.org) (ISC, Copyright Mike Bostock).
