# HTML Artifact — Visual Taste & Craft Rules (Editable)

Edit, add, or delete rules below to tune every generated page and prototype.

## 1. Ground Design in Subject Matter
- Derive palette, density, and typography from the actual product/domain (fintech ≠ travel ≠ AI app ≠ enterprise SaaS).
- Use real, domain-specific copy and data — never Lorem Ipsum or generic "Feature 1 / Feature 2".

## 2. Anti-Slop Ban List (Avoid Unless Explicitly Requested)
- No cliché purple/violet neon gradients on dark backgrounds.
- No cookie-cutter uniform card grids with identical shadows and border-radius everywhere.
- No tracked-out ALL-CAPS eyebrow label stacked above every heading.
- No single-word colored/italicized highlight inside every hero headline.
- No decorative `01 / 02 / 03` numbering unless content is genuinely sequential.
- No scattered scroll fade-up animations on every block; reserve motion for user-triggered state changes or 1 focal moment.

## 3. Typography & Figma Compatibility
- Max 1–2 font families. Always lead font stacks with **Figma-native Google Fonts** (`"Plus Jakarta Sans"`, `"DM Sans"`, `"Newsreader"`, `"JetBrains Mono"`, `"IBM Plex Sans Arabic"`) and standard weights (`400`, `500`, `600`, `700`).
- Never put OS-only fonts (`-apple-system`, `SF Pro Text`, `Iowan Old Style`) first — always lead with cross-platform Google Fonts (`Plus Jakarta Sans`, `Newsreader`, `JetBrains Mono`, `IBM Plex Sans Arabic`, or the brand's own Google Font), which `figma-board.html` preserves 1:1.
- Tight display tracking (`-0.025em`), comfortable body measure (`< 75ch`), `font-variant-numeric: tabular-nums` on numbers.

## 4. Strict Iconography Law (ZERO Cheap Symbols!)
- **BANNED**: Never use raw Unicode/ASCII symbols (`←`, `→`, `☆`, `ⓘ`, `⌕`, `✕`, `+`, `◐`, `☀`, `☾`, `☰`, `↻`) or emojis as UI icons. They render inconsistently and look cheap.
- **MANDATORY**: Use crisp, consistent **`24×24` stroke SVG icons** (`stroke="currentColor"`, `fill="none"`, `stroke-width="1.8"`, `stroke-linecap="round"`, `stroke-linejoin="round"`).
  - When the **`hugeicons` MCP** is available, fetch authentic **Hugeicons** SVGs directly (`search_icons` → `get_icon_code`).
  - Every bottom navigation tab MUST be a vertical Auto-Layout stack with a crisp `18–20px` SVG icon + `10.5–11px` label (`display: flex; flex-direction: column; align-items: center; gap: 3px;`) — never text-only pills!

## 5. Strict Figma-Compatible Auto-Layout Law
- Every screen, header, card, list, button, chip row, and tab bar MUST use explicit **CSS Flexbox or CSS Grid Auto-Layout** (`display: flex`, `flex-direction`, `align-items`, `justify-content`, `gap`, `padding`).
- Never use manual `margin-top`/`margin-left` hacks or `position: absolute` where Flex Auto-Layout belongs — proper Flex containers translate 1:1 into real **Figma Auto Layout** (`HORIZONTAL`/`VERTICAL` + `itemSpacing` + padding).
- Never lock `body` with `height: 100%; overflow: hidden` on scrolling websites or long mobile screens — use `min-height: 100%` so HTML Artifact's **Full Page** mode renders the entire screen unclipped from top to bottom.
- Wire every interactive navigation button with `data-goto="screen-id"` / `data-back` so the Prototype Player and Flow Arrows work automatically.
- Responsive from `390px` mobile to `1440px` desktop, keyboard-focusable, respects `prefers-reduced-motion`.

## 6. Personal / Team Preferences (Add Yours Here)
<!-- Add permanent project or personal preferences below:
- Use RTL (`dir="rtl"`) + `"IBM Plex Sans Arabic"` automatically for Arabic prompts.
-->
