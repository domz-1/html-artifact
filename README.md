<p align="center">
  <img src="./assets/html-artifact-banner.png" alt="html-artifact — Figma-Grade HTML Studio" width="760" />
</p>

# html-artifact

Figma-grade pure **HTML5 / CSS / vanilla ES6 JS** design, prototyping, live-preview & export studio skill for AI agents — **zero React, zero Vite, zero npm, zero build steps**.

Supports two modes:
1. **Multi-Page Full-Height Interactive Canvas & Figma-Style Prototypes** — separate editable `pages/*.html` files rendered at **full unclipped height** as **Figma-capturable Light DOM (zero `<iframe>` blank boxes!)** in one clean `canvas.html` + 1:1 `figma-board.html`, complete with full Figma keybindings, Dev Inspect (CSS/Tailwind copy), Comment Pins, per-screen Light/Dark + RTL/LTR + Breakpoint switching, Pixel Diff overlay, interactive Prototype Player, live Local + LAN server (`serve.mjs`), and zero-npm CLI Export Suite (`export.mjs`).
2. **Single-File HTML Artifacts** — self-contained editorial docs (`doc.html`), landing pages (`landing.html`), interactive dashboards (`dashboard.html`), mobile prototypes (`mobile-ui.html`), and keyboard-navigable slide decks (`deck.html`).

## Install

```bash
bunx skills add domz-1/html-artifact --skill html-artifact -y
# or
npx -y skills add domz-1/html-artifact --skill html-artifact -y
```

## Studio Capabilities

- **Full-Page Unclipped Canvas (`Shift+F`)**: Renders tall landing pages and scrollable mobile screens at full natural height with an optional fold guide (`Shift+R`).
- **Full Figma Keybindings (`?`)**: `V` Select/Marquee, `H` Hand, `Space+Drag` pan, `I` Interact, `D` Dev Inspect, `C` Comment Pins, `Shift+0/1/2` zoom, `N`/`Shift+N` next/prev frame, `Arrows` nudge, `Alt+Hover` redlines, `Shift+E`/`L` flow arrows, `Ctrl+\` clean UI, `P` Prototype Player.
- **Dev Inspect (`D`) & Review Comments (`C`)**: Inspect box model, typography, and colors with 1-click **Copy CSS** / **Copy Tailwind**, and drop numbered comment pins anchored to artboards.
- **Multi-Select Auto-Layout Bar**: Select 2+ artboards to `Align Top`, `Align Mid`, or `Tidy 80px`.
- **Per-Screen Controls**: Toggle Light/Dark, RTL/LTR, Breakpoint (`390` / `768` / `1440`), and Pixel Diff overlay per screen.
- **Live Local + LAN Server (`scripts/serve.mjs`)**: Zero-npm server binding `0.0.0.0` (preview on desktop + mobile over LAN) with auto-sync and SSE live-reload on save.
- **Zero-Dependency CLI Export Suite (`scripts/export.mjs`)**:
  - Client Deck PDF (`<slug>-client-deck.pdf`) & Raw Screens PDF (`<slug>-screens-raw.pdf`)
  - 2x HiDPI full-height PNGs (`exports/png/*.png`) & standalone SVGs (`exports/svg/*.svg`)
  - Single-file shareable prototype (`exports/share-prototype.html`)
  - Design Tokens (`tokens.json`, `tokens.figma.json`, `tailwind.tokens.js`)
  - `figma-scene.json` (Auto-Layout scene tree for Ponytail / Figma MCP direct push)

## Figma Capture (Zero Blank Frames)

Because browser capture extensions (`html.to.design`, Figma Capture) skip cross-origin `<iframe>` internals on `file://`, `sync-manifest.mjs` compiles each `pages/*.html` + `tokens.css` into scoped Light DOM while preserving exact declared Google Fonts:
- **`canvas.html` (Select / Inspect mode)**: renders real Light DOM directly (no `<iframe>`), while **Interact (`I`)** & **▶ Prototype (`P`)** run live interactive frames.
- **`figma-board.html`**: clean 1:1 full-height frames side-by-side with zero toolbar chrome — capture straight into Figma as editable Auto-Layout layers.

## CLI Commands

```bash
# Start live local + LAN server with auto-sync & live-reload
node skills/html-artifact/scripts/serve.mjs <project-dir> --port=4173 --device=mobile

# One-off or watch sync (generates pages-manifest.js, pages-inline.js, figma-board.html)
node skills/html-artifact/scripts/sync-manifest.mjs <project-dir> --device=desktop --watch

# Export full deliverable bundle (PDFs, 2x PNGs, SVGs, Share HTML, Tokens, Figma JSON)
node skills/html-artifact/scripts/export.mjs <project-dir> --all
```

## Structure

```text
skills/html-artifact/
├── SKILL.md                    # Core rules, studio tools & workflows
├── design-tokens.css           # Editable global CSS variables (light/dark)
├── rules/
│   └── design-rules.md         # Anti-slop visual craft, icons, Auto-Layout & RTL rules
├── scripts/
│   ├── sync-manifest.mjs       # Manifest + --watch + Light-DOM snapshots + figma-board.html
│   ├── serve.mjs               # Zero-npm Local + LAN dev server with SSE live-reload
│   └── export.mjs              # PDF / 2x PNG / SVG / Share HTML / Tokens / Figma JSON exporter
└── templates/
    ├── canvas.html             # Figma-grade infinite canvas + Dev Inspect + Comments + Prototype
    ├── pages-manifest.js       # Ordered screens, dimensions, coords & flow links
    ├── page-base.html          # Starter app screen with Prototype Bridge (data-goto / data-back)
    ├── landing.html            # Full-height marketing / landing page template
    ├── doc.html                # Single-file editorial doc template
    ├── dashboard.html          # Single-file interactive dashboard template
    ├── mobile-ui.html          # Single-file mobile UI template
    └── deck.html               # Single-file slide deck template
```
