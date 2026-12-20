#!/usr/bin/env node
/**
 * HTML Artifact — Zero-Dependency Export Suite
 *
 * Exports from any HTML Artifact project (<projectDir>/pages/*.html):
 *  - Client Deck PDF      (<name>-client-deck.pdf)   — cover + index + 1 full-height screen/page
 *  - Raw Screens PDF      (<name>-screens-raw.pdf)   — Zero-chrome exact screens (ideal for Figma import)
 *  - 2x HiDPI PNGs        (png/<01-id>@2x.png)       — Full-height crisp PNG per screen via Chrome/Brave
 *  - Vector SVGs          (svg/<01-id>.svg)          — Standalone full-height SVG per screen
 *  - Shareable Prototype  (share-prototype.html)     — Single self-contained HTML with all screens + Prototype Player
 *  - Design Tokens        (tokens.json, tokens.figma.json, tailwind.tokens.js)
 *  - Figma Scene Tree     (figma-scene.json)         — Structured layout & text tree for Ponytail/Figma MCP push
 *
 * Usage:
 *   node export.mjs [project-dir] [--all | --pdf-deck | --pdf-raw | --png | --svg | --share | --tokens | --figma-json] [--device=mobile|desktop|tablet]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const dir = path.resolve(args.find((a) => !a.startsWith('--')) || '.');
const deviceArg = args.find((a) => a.startsWith('--device=')) || '';

const explicitFlags = args.filter((a) =>
  ['--pdf-deck', '--pdf-raw', '--png', '--svg', '--share', '--tokens', '--figma-json'].includes(a)
);
const runAll = args.includes('--all') || explicitFlags.length === 0;
const want = (flag) => runAll || explicitFlags.includes(flag);

const exportDir = path.join(dir, 'exports');
fs.mkdirSync(exportDir, { recursive: true });

// 0. Always run sync-manifest.mjs first so manifest + Light-DOM snapshots are fresh
const syncScript = path.join(__dirname, 'sync-manifest.mjs');
const syncArgs = [syncScript, dir];
if (deviceArg) syncArgs.push(deviceArg);
execFileSync(process.execPath, syncArgs, { stdio: 'inherit' });

const manifestSrc = fs.readFileSync(path.join(dir, 'pages-manifest.js'), 'utf8');
const inlineSrc = fs.readFileSync(path.join(dir, 'pages-inline.js'), 'utf8');
const cfgMatch = manifestSrc.match(/window\.CANVAS_CONFIG\s*=\s*(\{[\s\S]*?\});/);
const listMatch = manifestSrc.match(/window\.CANVAS_MANIFEST\s*=\s*(\[[\s\S]*?\]);/);
const inlineMatch = inlineSrc.match(/window\.CANVAS_INLINE\s*=\s*(\{[\s\S]*\});/);

const config = cfgMatch ? JSON.parse(cfgMatch[1]) : { title: path.basename(dir) };
const pages = listMatch ? JSON.parse(listMatch[1]) : [];
const inlineMap = inlineMatch ? JSON.parse(inlineMatch[1]) : {};
const slugName = (config.title || path.basename(dir))
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '') || 'html-artifact-project';

const BRAND_LOGO_SVG = `<svg width="168" height="34" viewBox="0 0 260 52" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ha_el" x1="4" y1="10" x2="22" y2="42" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#38BDF8"/><stop offset="55%" stop-color="#8B5CF6"/><stop offset="100%" stop-color="#38BDF8"/></linearGradient><linearGradient id="ha_ec" x1="22" y1="4" x2="54" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#38BDF8"/><stop offset="48%" stop-color="#A855F7"/><stop offset="100%" stop-color="#FB7142"/></linearGradient><linearGradient id="ha_er" x1="54" y1="10" x2="72" y2="42" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#38BDF8"/><stop offset="55%" stop-color="#FB7142"/><stop offset="100%" stop-color="#8B5CF6"/></linearGradient><linearGradient id="ha_ey" x1="27" y1="18" x2="49" y2="34" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#67E8F9" stop-opacity="0.95"/><stop offset="100%" stop-color="#A855F7" stop-opacity="0.8"/></linearGradient></defs><path d="M18 14L6 26L18 38" stroke="url(#ha_el)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 14L70 26L58 38" stroke="url(#ha_er)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 5L52 13V39L38 47L24 39V13L38 5Z" stroke="url(#ha_ec)" stroke-width="2.6" stroke-linejoin="round" fill="rgba(56,189,248,0.10)"/><path d="M38 17L47 22L38 27L29 22L38 17Z" fill="url(#ha_ey)" stroke="#E0F2FE" stroke-width="0.9" stroke-linejoin="round"/><path d="M29.5 26.2L38 31L46.5 26.2" stroke="#38BDF8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M29.5 30.2L38 35L46.5 30.2" stroke="#A855F7" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="36" y="3" width="4" height="4" rx="0.8" fill="#FFF" stroke="#38BDF8" stroke-width="1"/><rect x="36" y="45" width="4" height="4" rx="0.8" fill="#FFF" stroke="#38BDF8" stroke-width="1"/><text x="84" y="34" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.03em"><tspan fill="#22D3EE">#</tspan><tspan fill="#FFFFFF"> html-artifact</tspan></text></svg>`;

const GOOGLE_FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Newsreader:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" />`;

/* Find local Chromium-based browser (zero npm!) */
function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'google-chrome',
    'brave-browser',
    'chromium',
    'chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  ].filter(Boolean);
  for (const bin of candidates) {
    const res = spawnSync('which', [bin], { encoding: 'utf8' });
    if (res.status === 0 && res.stdout.trim()) return res.stdout.trim();
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

/* ---------------------------------------------------------------------------
   1. DESIGN TOKENS EXPORT (tokens.json, tokens.figma.json, tailwind.tokens.js)
   --------------------------------------------------------------------------- */
function exportTokens() {
  const tokensPath = path.join(dir, 'tokens.css');
  if (!fs.existsSync(tokensPath)) return;
  const css = fs.readFileSync(tokensPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

  const extractVars = (block) => {
    const vars = {};
    const re = /--([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
    let m;
    while ((m = re.exec(block)) !== null) vars[m[1].trim()] = m[2].trim();
    return vars;
  };

  const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/);
  const darkMatch = css.match(/\[data-theme=["']dark["']\]\s*\{([\s\S]*?)\}/);
  const lightVars = rootMatch ? extractVars(rootMatch[1]) : {};
  const darkVars = darkMatch ? extractVars(darkMatch[1]) : {};

  // W3C Design Tokens JSON
  const w3c = {};
  for (const [k, v] of Object.entries(lightVars)) {
    const isColor = /^(#|rgba?\(|hsla?\()/i.test(v);
    w3c[k] = {
      $type: isColor ? 'color' : k.startsWith('font') ? 'fontFamily' : 'dimension',
      $value: v,
      ...(darkVars[k] ? { $extensions: { mode: { dark: darkVars[k] } } } : {}),
    };
  }
  fs.writeFileSync(path.join(exportDir, 'tokens.json'), JSON.stringify(w3c, null, 2), 'utf8');

  // Figma Variables Collection JSON
  const figmaVars = {
    collection: config.title || 'Design Tokens',
    modes: ['Light', 'Dark'],
    variables: Object.keys({ ...lightVars, ...darkVars }).map((name) => {
      const lv = lightVars[name] ?? darkVars[name];
      const dv = darkVars[name] ?? lightVars[name];
      const isColor = /^(#|rgba?\(|hsla?\()/i.test(lv);
      return {
        name: name.replace(/-/g, '/'),
        type: isColor ? 'COLOR' : /^\d+(\.\d+)?px$/.test(lv) ? 'FLOAT' : 'STRING',
        valuesByMode: { Light: lv, Dark: dv },
      };
    }),
  };
  fs.writeFileSync(path.join(exportDir, 'tokens.figma.json'), JSON.stringify(figmaVars, null, 2), 'utf8');

  // Tailwind theme.extend config
  const colors = {};
  const borderRadius = {};
  const fontFamily = {};
  for (const [k, v] of Object.entries(lightVars)) {
    if (/^(#|rgba?\(|hsla?\()/i.test(v)) colors[k] = `var(--${k})`;
    else if (k.startsWith('radius-')) borderRadius[k.replace('radius-', '')] = `var(--${k})`;
    else if (k.startsWith('font-')) fontFamily[k.replace('font-', '')] = v.split(',').map((s) => s.trim().replace(/^["']|["']$/g, ''));
  }
  const twOut = `// Generated by HTML Artifact from tokens.css\nexport default {\n  theme: {\n    extend: ${JSON.stringify(
    { colors, borderRadius, fontFamily },
    null,
    6
  ).replace(/\n/g, '\n    ')},\n  },\n};\n`;
  fs.writeFileSync(path.join(exportDir, 'tailwind.tokens.js'), twOut, 'utf8');
  console.log(`  ✓ Tokens -> exports/tokens.json, tokens.figma.json, tailwind.tokens.js`);
}

/* ---------------------------------------------------------------------------
   2. SINGLE-FILE SHAREABLE INTERACTIVE PROTOTYPE (share-prototype.html)
   --------------------------------------------------------------------------- */
function exportShareHtml() {
  const embeddedPages = pages.map((p) => {
    const snap = inlineMap[p.id] || { scopeId: `s_${p.id}`, theme: 'light', dir: '', css: '', html: '' };
    return { ...p, ...snap };
  });

  const allCss = embeddedPages.map((p) => p.css).join('\n');
  const screensMarkup = embeddedPages
    .map(
      (p, idx) => `
      <div class="sp-screen ${idx === 0 ? 'active' : ''}" data-idx="${idx}" data-id="${p.id}" data-title="${p.title}" data-width="${p.width}" data-height="${p.height}" data-device="${p.device}">
        <div class="sp-frame ${p.device === 'mobile' ? 'mobile' : ''}" style="width:${p.width}px;min-height:${p.height}px">
          <div id="${p.scopeId}" data-theme="${p.theme}" ${p.dir ? `dir="${p.dir}"` : ''} style="width:100%;min-height:${p.height}px">${p.html}</div>
        </div>
      </div>`
    )
    .join('\n');

  const shareHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${config.title || 'HTML Artifact Prototype'} — Interactive Share</title>
  ${GOOGLE_FONTS}
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0; min-height: 100vh; background: #09090c; color: #f4f4f6;
      font-family: "Plus Jakarta Sans", "IBM Plex Sans Arabic", sans-serif;
    }
    .sp-bar {
      position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 50;
      background: rgba(18, 19, 25, 0.90); backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.12); border-radius: 999px;
      padding: 6px 12px; display: flex; align-items: center; gap: 8px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.55);
    }
    .sp-btn {
      height: 28px; padding: 0 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.12);
      background: rgba(255,255,255,0.05); color: #f4f4f6; font: inherit; font-size: 12px; font-weight: 600;
      cursor: pointer; display: inline-flex; align-items: center; gap: 4px;
    }
    .sp-btn:hover { background: rgba(255,255,255,0.12); }
    .sp-btn.accent { background: #ED1F4A; border-color: #ED1F4A; }
    .sp-title { font-size: 12.5px; font-weight: 600; padding: 0 6px; white-space: nowrap; }
    .sp-stage {
      min-height: 100vh; padding: 76px 24px 48px;
      display: flex; align-items: flex-start; justify-content: center;
    }
    .sp-screen { display: none; }
    .sp-screen.active { display: block; animation: fadeIn 180ms ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    .sp-frame {
      position: relative; border-radius: 20px; overflow: hidden;
      background: #ffffff; border: 1px solid rgba(255,255,255,0.15);
      box-shadow: 0 32px 84px rgba(0,0,0,0.68);
    }
    .sp-frame.mobile { border-radius: 40px; border: 7px solid #1f222b; }
    .sp-frame .app, .sp-frame .scroll-area { height: auto !important; max-height: none !important; overflow: visible !important; }
    .hotspot-flash { outline: 2.5px solid #ED1F4A !important; outline-offset: 2px; box-shadow: 0 0 0 6px rgba(237,31,74,0.28) !important; }
  </style>
  <style>${allCss}</style>
</head>
<body>
  <header class="sp-bar">
    ${BRAND_LOGO_SVG.replace('width="118" height="28"', 'width="58" height="14"')}
    <button class="sp-btn" id="backBtn">← Back</button>
    <button class="sp-btn" id="prevBtn">‹</button>
    <span class="sp-title" id="screenTitle"></span>
    <button class="sp-btn" id="nextBtn">›</button>
    <button class="sp-btn accent" id="hotspotsBtn">Hotspots</button>
  </header>
  <main class="sp-stage" id="stage">
    ${screensMarkup}
  </main>
  <script>
    (() => {
      const screens = [...document.querySelectorAll('.sp-screen')];
      let idx = 0;
      const historyStack = [];
      const show = (next, push = false) => {
        const clamped = Math.max(0, Math.min(screens.length - 1, next));
        if (push && clamped !== idx) historyStack.push(idx);
        idx = clamped;
        screens.forEach((s, i) => s.classList.toggle('active', i === idx));
        document.getElementById('screenTitle').textContent = (idx + 1) + '/' + screens.length + ' · ' + screens[idx].dataset.title;
        document.getElementById('backBtn').style.opacity = historyStack.length ? '1' : '0.45';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      const flash = () => {
        const els = screens[idx].querySelectorAll('[data-goto], [data-back]');
        els.forEach(e => e.classList.add('hotspot-flash'));
        setTimeout(() => els.forEach(e => e.classList.remove('hotspot-flash')), 700);
      };
      document.addEventListener('click', (e) => {
        const back = e.target.closest('[data-back]');
        if (back) { e.preventDefault(); if (historyStack.length) show(historyStack.pop(), false); return; }
        const goto = e.target.closest('[data-goto]');
        if (goto) {
          e.preventDefault();
          const t = goto.dataset.goto;
          const found = screens.findIndex(s => s.dataset.id === t);
          if (found !== -1) show(found, true);
          return;
        }
        if (e.target === document.getElementById('stage')) flash();
      });
      document.getElementById('backBtn').onclick = () => { if (historyStack.length) show(historyStack.pop(), false); };
      document.getElementById('prevBtn').onclick = () => show(idx - 1, false);
      document.getElementById('nextBtn').onclick = () => show(idx + 1, false);
      document.getElementById('hotspotsBtn').onclick = flash;
      window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') show(idx + 1, false);
        else if (e.key === 'ArrowLeft') show(idx - 1, false);
        else if (e.key === 'Backspace' && historyStack.length) show(historyStack.pop(), false);
        else if (e.key === 'h' || e.key === 'H') flash();
      });
      show(0, false);
    })();
  </script>
</body>
</html>
`;
  const outPath = path.join(exportDir, 'share-prototype.html');
  fs.writeFileSync(outPath, shareHtml, 'utf8');
  console.log(`  ✓ Share Prototype -> exports/share-prototype.html`);
}

/* ---------------------------------------------------------------------------
   3. PER-SCREEN STANDALONE SVG EXPORT (svg/<01-id>.svg)
   --------------------------------------------------------------------------- */
function exportSvgs(measuredHeights) {
  const svgDir = path.join(exportDir, 'svg');
  fs.mkdirSync(svgDir, { recursive: true });
  pages.forEach((p, idx) => {
    const snap = inlineMap[p.id];
    if (!snap) return;
    const h = measuredHeights[p.id] || p.height;
    const num = String(idx + 1).padStart(2, '0');
    const safeCss = snap.css.replace(/\]\]>/g, ']]&gt;');
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${p.width}" height="${h}" viewBox="0 0 ${p.width} ${h}">
  <title>${p.title}</title>
  <style><![CDATA[
${safeCss}
  ]]></style>
  <foreignObject x="0" y="0" width="${p.width}" height="${h}">
    <div xmlns="http://www.w3.org/1999/xhtml" id="${snap.scopeId}" data-theme="${snap.theme}" ${snap.dir ? `dir="${snap.dir}"` : ''} style="width:${p.width}px;min-height:${h}px;height:auto;">
      ${snap.html}
    </div>
  </foreignObject>
</svg>
`;
    fs.writeFileSync(path.join(svgDir, `${num}-${p.id}.svg`), svg, 'utf8');
  });
  console.log(`  ✓ SVGs (${pages.length}) -> exports/svg/`);
}

/* ---------------------------------------------------------------------------
   4. CDP HEADLESS CHROME / BRAVE RUNNER (Zero-NPM 2x PNGs + PDFs + Figma Scene)
   --------------------------------------------------------------------------- */
async function runHeadlessExports(browserBin) {
  const port = 9330 + Math.floor(Math.random() * 400);
  const tmpUserDir = path.join(exportDir, '.tmp-chrome-profile');
  fs.rmSync(tmpUserDir, { recursive: true, force: true });

  const proc = spawn(
    browserBin,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${tmpUserDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--allow-file-access-from-files',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  // Wait for CDP endpoint
  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await res.json();
      const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget) { wsUrl = pageTarget.webSocketDebuggerUrl; break; }
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }

  if (!wsUrl) {
    proc.kill('SIGKILL');
    fs.rmSync(tmpUserDir, { recursive: true, force: true });
    throw new Error('Could not connect to headless Chrome/Brave CDP endpoint.');
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let msgId = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const data = JSON.parse(ev.data.toString());
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result);
    }
  });

  const cdp = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await cdp('Page.enable');
  await cdp('Runtime.enable');

  const navigateAndWait = async (fileUrl) => {
    await cdp('Page.navigate', { url: fileUrl });
    await new Promise((r) => setTimeout(r, 450));
    await cdp('Runtime.evaluate', {
      expression: 'document.fonts ? document.fonts.ready.then(() => true) : true',
      awaitPromise: true,
    });
    await new Promise((r) => setTimeout(r, 120));
  };

  const measuredHeights = {};
  const figmaScenes = [];
  const pngDir = path.join(exportDir, 'png');
  if (want('--png')) fs.mkdirSync(pngDir, { recursive: true });

  // Measure full heights + capture 2x PNGs + extract Figma Scene JSON from each screen!
  if (want('--png') || want('--figma-json') || want('--svg') || want('--pdf-deck') || want('--pdf-raw')) {
    const tmpScreenHtml = path.join(exportDir, '.tmp-screen.html');

    for (let idx = 0; idx < pages.length; idx++) {
      const p = pages[idx];
      const snap = inlineMap[p.id];
      if (!snap) continue;

      const screenDoc = `<!doctype html><html><head><meta charset="UTF-8" />${GOOGLE_FONTS}<style>*{box-sizing:border-box}html,body{margin:0;padding:0;background:transparent}#${snap.scopeId} .app,#${snap.scopeId} .scroll-area,#${snap.scopeId} main{height:auto!important;max-height:none!important;overflow:visible!important}${snap.css}</style></head><body><div id="${snap.scopeId}" data-theme="${snap.theme}" ${snap.dir ? `dir="${snap.dir}"` : ''} style="width:${p.width}px;min-height:${p.height}px;height:auto;position:relative;overflow:hidden">${snap.html}</div></body></html>`;
      fs.writeFileSync(tmpScreenHtml, screenDoc, 'utf8');

      await cdp('Emulation.setDeviceMetricsOverride', {
        width: p.width,
        height: p.height,
        deviceScaleFactor: 2,
        mobile: p.device === 'mobile',
      });
      await navigateAndWait('file://' + tmpScreenHtml);

      const hEval = await cdp('Runtime.evaluate', {
        expression: `Math.max(${p.height}, Math.ceil(document.getElementById(${JSON.stringify(snap.scopeId)}).scrollHeight))`,
        returnByValue: true,
      });
      const fullH = Math.min(12000, hEval.result?.value || p.height);
      measuredHeights[p.id] = fullH;

      await cdp('Emulation.setDeviceMetricsOverride', {
        width: p.width,
        height: fullH,
        deviceScaleFactor: 2,
        mobile: p.device === 'mobile',
      });
      await new Promise((r) => setTimeout(r, 80));

      if (want('--png')) {
        const shot = await cdp('Page.captureScreenshot', {
          format: 'png',
          clip: { x: 0, y: 0, width: p.width, height: fullH, scale: 1 },
          captureBeyondViewport: true,
        });
        const num = String(idx + 1).padStart(2, '0');
        fs.writeFileSync(path.join(pngDir, `${num}-${p.id}@2x.png`), Buffer.from(shot.data, 'base64'));
      }

      if (want('--figma-json')) {
        const treeEval = await cdp('Runtime.evaluate', {
          expression: `(() => {
            const root = document.getElementById(${JSON.stringify(snap.scopeId)});
            const rootRect = root.getBoundingClientRect();
            const mapStyle = (w) => {
              const n = parseInt(w, 10) || 400;
              if (n >= 700) return 'Bold';
              if (n >= 600) return 'SemiBold';
              if (n >= 500) return 'Medium';
              return 'Regular';
            };
            const nodes = [];
            const walk = (el, depth) => {
              if (depth > 10 || nodes.length > 450) return;
              const cs = getComputedStyle(el);
              if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
              const r = el.getBoundingClientRect();
              if (r.width < 1 || r.height < 1) return;
              const x = Math.round(r.left - rootRect.left);
              const y = Math.round(r.top - rootRect.top);
              const w = Math.round(r.width);
              const h = Math.round(r.height);
              const bg = cs.backgroundColor;
              const hasBg = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
              const hasBorder = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none';
              const isFlex = cs.display === 'flex' || cs.display === 'inline-flex';
              if (hasBg || hasBorder || isFlex) {
                nodes.push({
                  type: 'FRAME', name: el.className?.toString().split(' ')[0] || el.tagName.toLowerCase(),
                  x, y, width: w, height: h,
                  layoutMode: isFlex ? (cs.flexDirection.startsWith('col') ? 'VERTICAL' : 'HORIZONTAL') : 'NONE',
                  itemSpacing: isFlex ? (parseFloat(cs.gap) || 0) : 0,
                  paddingTop: parseFloat(cs.paddingTop) || 0,
                  paddingRight: parseFloat(cs.paddingRight) || 0,
                  paddingBottom: parseFloat(cs.paddingBottom) || 0,
                  paddingLeft: parseFloat(cs.paddingLeft) || 0,
                  fill: hasBg ? bg : null,
                  stroke: hasBorder ? cs.borderTopColor : null,
                  strokeWeight: hasBorder ? parseFloat(cs.borderTopWidth) : 0,
                  cornerRadius: parseFloat(cs.borderTopLeftRadius) || 0,
                });
              }
              for (const child of el.childNodes) {
                if (child.nodeType === 3) {
                  const text = child.textContent.replace(/\\s+/g, ' ').trim();
                  if (!text) continue;
                  const range = document.createRange();
                  range.selectNodeContents(child);
                  const tr = range.getBoundingClientRect();
                  if (tr.width < 1 || tr.height < 1) continue;
                  const fam = (cs.fontFamily || 'Plus Jakarta Sans').split(',')[0].replace(/['"]/g, '').trim();
                  nodes.push({
                    type: 'TEXT',
                    characters: text,
                    x: Math.round(tr.left - rootRect.left),
                    y: Math.round(tr.top - rootRect.top),
                    width: Math.ceil(tr.width),
                    height: Math.ceil(tr.height),
                    fontFamily: fam,
                    fontStyle: mapStyle(cs.fontWeight),
                    fontSize: parseFloat(cs.fontSize) || 14,
                    color: cs.color,
                  });
                } else if (child.nodeType === 1 && child.tagName !== 'SCRIPT' && child.tagName !== 'STYLE') {
                  walk(child, depth + 1);
                }
              }
            };
            walk(root, 0);
            return nodes;
          })()`,
          returnByValue: true,
        });
        figmaScenes.push({
          id: p.id,
          name: p.title,
          width: p.width,
          height: fullH,
          x: p.x || idx * (p.width + 96),
          y: p.y || 0,
          nodes: treeEval.result?.value || [],
        });
      }
    }

    fs.rmSync(tmpScreenHtml, { force: true });
    if (want('--png')) console.log(`  ✓ 2x PNGs (${pages.length}) -> exports/png/`);
    if (want('--figma-json')) {
      fs.writeFileSync(
        path.join(exportDir, 'figma-scene.json'),
        JSON.stringify({ project: config.title, generator: 'html-artifact', frames: figmaScenes }, null, 2),
        'utf8'
      );
      console.log(`  ✓ Figma Scene JSON -> exports/figma-scene.json (ready for Ponytail MCP push)`);
    }
  }

  // Helper to print an HTML doc to PDF via CDP
  const printHtmlToPdf = async (htmlContent, outPdfPath, paperWidthIn, paperHeightIn) => {
    const tmpPdfHtml = path.join(exportDir, '.tmp-pdf.html');
    fs.writeFileSync(tmpPdfHtml, htmlContent, 'utf8');
    await cdp('Emulation.clearDeviceMetricsOverride');
    await navigateAndWait('file://' + tmpPdfHtml);
    const pdfRes = await cdp('Page.printToPDF', {
      printBackground: true,
      preferCSSPageSize: true,
      paperWidth: paperWidthIn,
      paperHeight: paperHeightIn,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
    });
    fs.writeFileSync(outPdfPath, Buffer.from(pdfRes.data, 'base64'));
    fs.rmSync(tmpPdfHtml, { force: true });
  };

  const allCss = pages.map((p) => inlineMap[p.id]?.css || '').join('\n');

  // 4A. Client Deck PDF (Cover + Screen Index + 1 Full-Height Screen per Page)
  if (want('--pdf-deck')) {
    const today = new Date().toISOString().slice(0, 10);
    const indexRows = pages
      .map(
        (p, i) =>
          `<div class="idx-row"><span class="idx-num">${String(i + 1).padStart(2, '0')}</span><span class="idx-title">${p.title}</span><span class="idx-dim">${p.width} × ${measuredHeights[p.id] || p.height}px</span></div>`
      )
      .join('');

    const deckPages = pages
      .map((p, i) => {
        const snap = inlineMap[p.id];
        if (!snap) return '';
        const h = measuredHeights[p.id] || p.height;
        return `
        <section class="deck-page">
          <div class="dp-head">
            <div class="dp-left"><span class="dp-num">${String(i + 1).padStart(2, '0')}</span><span class="dp-title">${p.title}</span></div>
            <div class="dp-meta">${p.width} × ${h}px · ${config.title || 'HTML Artifact'}</div>
          </div>
          <div class="dp-stage">
            <div class="dp-frame ${p.device === 'mobile' ? 'mobile' : ''}" id="${snap.scopeId}" data-theme="${snap.theme}" ${snap.dir ? `dir="${snap.dir}"` : ''} style="width:${p.width}px;min-height:${h}px;height:auto">${snap.html}</div>
          </div>
        </section>`;
      })
      .join('\n');

    const maxW = Math.max(960, ...pages.map((p) => p.width + 160));
    const maxH = Math.max(820, ...pages.map((p) => (measuredHeights[p.id] || p.height) + 170));

    const deckHtml = `<!doctype html><html><head><meta charset="UTF-8" />${GOOGLE_FONTS}<style>
      @page { size: ${maxW}px ${maxH}px; margin: 0; }
      * { box-sizing: border-box; }
      html, body { margin: 0; padding: 0; background: #09090c; color: #f4f4f6; font-family: "Plus Jakarta Sans", "IBM Plex Sans Arabic", sans-serif; }
      .cover {
        width: ${maxW}px; height: ${maxH}px; padding: 72px 84px; page-break-after: always;
        display: flex; flex-direction: column; justify-content: space-between;
        background: radial-gradient(circle 540px at 85% 20%, rgba(237,31,74,0.18), transparent 65%), #09090c;
      }
      .cover h1 { font-size: 54px; line-height: 1.08; letter-spacing: -0.03em; margin: 28px 0 12px; }
      .cover .sub { font-size: 18px; color: #9ca3af; margin: 0; }
      .idx { margin-top: 40px; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px 36px; }
      .idx-row { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.08); font-size: 14px; }
      .idx-num { font-family: "JetBrains Mono", monospace; color: #ED1F4A; font-weight: 600; }
      .idx-title { flex: 1; font-weight: 600; }
      .idx-dim { font-family: "JetBrains Mono", monospace; font-size: 12px; color: #8b8f9c; }
      .cover-foot { display: flex; justify-content: space-between; font-size: 13px; color: #8b8f9c; border-top: 1px solid rgba(255,255,255,0.10); padding-top: 20px; }
      .deck-page {
        width: ${maxW}px; height: ${maxH}px; padding: 36px 56px 48px; page-break-after: always;
        display: flex; flex-direction: column; background: #0c0d12;
      }
      .dp-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 22px; margin-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.10); }
      .dp-left { display: flex; align-items: center; gap: 12px; }
      .dp-num { font-family: "JetBrains Mono", monospace; font-size: 12px; font-weight: 600; background: rgba(237,31,74,0.18); color: #ff5b7c; padding: 3px 8px; border-radius: 999px; }
      .dp-title { font-size: 18px; font-weight: 700; }
      .dp-meta { font-family: "JetBrains Mono", monospace; font-size: 12px; color: #8b8f9c; }
      .dp-stage { flex: 1; display: flex; align-items: flex-start; justify-content: center; }
      .dp-frame { position: relative; overflow: hidden; border-radius: 18px; border: 1px solid rgba(255,255,255,0.14); box-shadow: 0 28px 66px rgba(0,0,0,0.65); }
      .dp-frame.mobile { border-radius: 36px; border: 6px solid #1f222b; }
      .dp-frame .app, .dp-frame .scroll-area, .dp-frame main { height: auto !important; max-height: none !important; overflow: visible !important; }
      ${allCss}
    </style></head><body>
      <section class="cover">
        <div>
          ${BRAND_LOGO_SVG}
          <h1>${config.title || 'Design Deck'}</h1>
          <p class="sub">${pages.length} interactive screens · Full-height design presentation</p>
          <div class="idx">${indexRows}</div>
        </div>
        <div class="cover-foot"><span>Generated with HTML Artifact</span><span>${today}</span></div>
      </section>
      ${deckPages}
    </body></html>`;

    const outDeck = path.join(exportDir, `${slugName}-client-deck.pdf`);
    await printHtmlToPdf(deckHtml, outDeck, maxW / 96, maxH / 96);
    console.log(`  ✓ Client Deck PDF -> exports/${slugName}-client-deck.pdf`);
  }

  // 4B. Raw Screens PDF (zero cover, zero chrome — drag-drop directly into Figma!)
  if (want('--pdf-raw')) {
    const maxW = Math.max(...pages.map((p) => p.width), 390);
    const maxH = Math.max(...pages.map((p) => measuredHeights[p.id] || p.height), 844);
    const rawPages = pages
      .map((p) => {
        const snap = inlineMap[p.id];
        if (!snap) return '';
        const h = measuredHeights[p.id] || p.height;
        return `<section class="raw-page"><div id="${snap.scopeId}" data-theme="${snap.theme}" ${snap.dir ? `dir="${snap.dir}"` : ''} style="width:${p.width}px;min-height:${h}px;height:auto;position:relative;overflow:hidden">${snap.html}</div></section>`;
      })
      .join('\n');

    const rawHtml = `<!doctype html><html><head><meta charset="UTF-8" />${GOOGLE_FONTS}<style>
      @page { size: ${maxW}px ${maxH}px; margin: 0; }
      * { box-sizing: border-box; }
      html, body { margin: 0; padding: 0; background: #ffffff; }
      .raw-page { width: ${maxW}px; height: ${maxH}px; page-break-after: always; overflow: hidden; }
      .raw-page .app, .raw-page .scroll-area, .raw-page main { height: auto !important; max-height: none !important; overflow: visible !important; }
      ${allCss}
    </style></head><body>${rawPages}</body></html>`;

    const outRaw = path.join(exportDir, `${slugName}-screens-raw.pdf`);
    await printHtmlToPdf(rawHtml, outRaw, maxW / 96, maxH / 96);
    console.log(`  ✓ Raw Screens PDF -> exports/${slugName}-screens-raw.pdf`);
  }

  ws.close();
  proc.kill('SIGTERM');
  fs.rmSync(tmpUserDir, { recursive: true, force: true });
  return measuredHeights;
}

/* Main */
(async () => {
  console.log(`[HTML Artifact] Exporting "${config.title || path.basename(dir)}" (${pages.length} screen(s))…`);
  if (want('--tokens')) exportTokens();
  if (want('--share')) exportShareHtml();

  let measuredHeights = {};
  const needsBrowser = want('--png') || want('--pdf-deck') || want('--pdf-raw') || want('--figma-json');
  if (needsBrowser) {
    const browserBin = findBrowser();
    if (!browserBin) {
      console.warn('  ! No local Chrome/Brave binary found; skipping headless PNG/PDF/Figma-Scene exports.');
    } else {
      measuredHeights = await runHeadlessExports(browserBin);
    }
  }
  if (want('--svg')) exportSvgs(measuredHeights);
  console.log(`[HTML Artifact] Done -> ${exportDir}`);
})().catch((err) => {
  console.error('[HTML Artifact] Export failed:', err);
  process.exit(1);
});
