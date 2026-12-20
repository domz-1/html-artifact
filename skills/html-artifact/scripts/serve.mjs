#!/usr/bin/env node
/**
 * HTML Artifact — Zero-Dependency Live Server (Local + LAN Network + Auto-Sync + Live Reload)
 *
 * Usage:
 *   node serve.mjs [project-dir] [--port=4173] [--host=0.0.0.0] [--device=mobile|desktop|tablet]
 *
 * Features:
 *  - Binds to 0.0.0.0 so the canvas & screens are accessible on localhost AND LAN (test on real phones!)
 *  - Runs sync-manifest.mjs on startup and watches pages/*.html + tokens.css for live ~20ms rebuilds
 *  - Pushes Server-Sent Events (/__ha_events) so open canvas tabs auto-reload on file save
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const dir = path.resolve(args.find((a) => !a.startsWith('--')) || '.');
const portArg = Number(args.find((a) => a.startsWith('--port='))?.split('=')[1] || 4173);
const host = args.find((a) => a.startsWith('--host='))?.split('=')[1] || '0.0.0.0';
const deviceArg = args.find((a) => a.startsWith('--device=')) || '';

const syncScript = path.join(__dirname, 'sync-manifest.mjs');
const pagesDir = path.join(dir, 'pages');
const tokensPath = path.join(dir, 'tokens.css');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
};

function runSync() {
  if (!fs.existsSync(pagesDir)) return;
  const syncArgs = [syncScript, dir];
  if (deviceArg) syncArgs.push(deviceArg);
  execFileSync(process.execPath, syncArgs, { stdio: 'inherit' });
}

function getLanIPs() {
  const ips = [];
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    for (const info of list || []) {
      if (info.family === 'IPv4' && !info.internal) ips.push(info.address);
    }
  }
  return ips;
}

runSync();

const sseClients = new Set();
const broadcastReload = () => {
  for (const res of sseClients) {
    try { res.write('data: reload\n\n'); } catch { sseClients.delete(res); }
  }
};

// Watch pages/ and tokens.css -> auto-sync & live-reload all connected browsers/phones
let debounce = null;
const onFileChange = () => {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    try {
      runSync();
      broadcastReload();
    } catch (err) {
      console.error('[HTML Artifact Serve] Sync error:', err.message);
    }
  }, 140);
};
if (fs.existsSync(pagesDir)) fs.watch(pagesDir, { persistent: true }, onFileChange);
if (fs.existsSync(tokensPath)) fs.watch(tokensPath, { persistent: true }, onFileChange);

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (urlPath === '/__ha_events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });
    res.write('data: connected\n\n');
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  const rel = urlPath === '/' ? 'canvas.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(dir, rel);

  // Prevent path traversal outside project root
  if (!fullPath.startsWith(dir + path.sep) && fullPath !== dir) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  fs.createReadStream(fullPath).pipe(res);
});

function listenWithFallback(port) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < portArg + 20) {
      listenWithFallback(port + 1);
    } else {
      console.error('[HTML Artifact Serve] Failed to start:', err.message);
      process.exit(1);
    }
  });
  server.listen(port, host, () => {
    const lans = getLanIPs();
    console.log(`\n[HTML Artifact Server] Serving ${dir}`);
    console.log(`  Local:   http://localhost:${port}/canvas.html`);
    for (const ip of lans) {
      console.log(`  Network: http://${ip}:${port}/canvas.html`);
    }
    console.log(`  Figma:   http://localhost:${port}/figma-board.html`);
    if (fs.existsSync(path.join(dir, 'exports/share-prototype.html'))) {
      console.log(`  Share:   http://localhost:${port}/exports/share-prototype.html`);
    }
    console.log(`  Live-reload active — edit pages/*.html or tokens.css to auto-refresh.\n`);
  });
}

listenWithFallback(portArg);
