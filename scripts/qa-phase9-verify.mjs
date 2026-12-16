import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const API_PORT = 14100;
const WEB_PORT = 13100;
const API_ORIGIN = `http://127.0.0.1:${API_PORT}`;
const WEB_ORIGIN = `http://127.0.0.1:${WEB_PORT}`;

const rootEnvPath = path.join(ROOT_DIR, '.env');
if (fs.existsSync(rootEnvPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(rootEnvPath);
}

function killTree(pid) {
  if (!pid) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      try {
        process.kill(pid, 'SIGKILL');
      } catch {
        // Ignore already-exited process
      }
    }
  }
}

async function waitForHttp(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Retry until ready
    }
    await delay(250);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function findBrowserExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  for (const exe of candidates) {
    if (fs.existsSync(exe)) return exe;
  }
  throw new Error('Neither Google Chrome nor Microsoft Edge was found on this machine.');
}

function scanBuiltChunksForSecrets() {
  const chunksDir = path.join(ROOT_DIR, 'apps', 'web', '.next', 'static', 'chunks');
  assert.ok(fs.existsSync(chunksDir), `Missing built client chunks directory at ${chunksDir}`);

  const jsFiles = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.js')) jsFiles.push(full);
    }
  }
  walk(chunksDir);

  let totalBytes = 0;
  const forbiddenLiterals = [
    'SUPABASE_SECRET_KEY',
    'DATABASE_URL',
    'SESSION_SECRET',
    'ADMIN_SESSION_SECRET',
    'sb_secret_',
    'postgresql://',
  ];

  const envSecretsToCheck = [
    process.env.SUPABASE_SECRET_KEY,
    process.env.SESSION_SECRET,
    process.env.ADMIN_SESSION_SECRET,
    process.env.DATABASE_URL,
    process.env.DIRECT_URL,
    ...(process.env.ADMIN_ALLOWED_EMAILS?.split(',').map((e) => e.trim()) ?? []),
  ]
    .filter((v) => typeof v === 'string' && v.trim().length >= 12 && !v.includes('REPLACE_WITH'));

  for (const file of jsFiles) {
    const content = fs.readFileSync(file, 'utf8');
    totalBytes += Buffer.byteLength(content, 'utf8');
    for (const marker of forbiddenLiterals) {
      assert.equal(
        content.includes(marker),
        false,
        `Forbidden secret marker "${marker}" found in client chunk ${path.basename(file)}`,
      );
    }
    for (const secretVal of envSecretsToCheck) {
      assert.equal(
        content.includes(secretVal),
        false,
        `Configured server secret value leaked into client chunk ${path.basename(file)}`,
      );
    }
  }

  return { fileCount: jsFiles.length, totalKb: Math.round((totalBytes / 1024) * 10) / 10 };
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', (err) => reject(new Error(`CDP WS error: ${String(err)}`)), {
        once: true,
      });
    });

    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(String(evt.data));
      if (msg.id) {
        const waiter = this.pending.get(msg.id);
        if (waiter) {
          this.pending.delete(msg.id);
          if (msg.error) waiter.reject(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
          else waiter.resolve(msg.result);
        }
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJs(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        `Browser JS exception: ${res.exceptionDetails.text} ${res.exceptionDetails.exception?.description ?? ''}`,
      );
    }
    return res.result?.value;
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // Ignore close error
    }
  }
}

async function main() {
  let apiProc;
  let webProc;
  let browserProc;
  let cdp;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-qa-chrome-'));

  try {
    console.log('1) Scanning Next.js client bundles for secret leakage & payload metrics...');
    const chunkStats = scanBuiltChunksForSecrets();
    console.log(`   -> ${chunkStats.fileCount} JS chunks scanned (${chunkStats.totalKb} KB), 0 secret leaks.`);

    console.log('2) Starting built NestJS API & Next.js production server on isolated ports...');
    apiProc = spawn('node', ['apps/api/dist/src/main.js'], {
      cwd: ROOT_DIR,
      env: {
        ...process.env,
        NODE_ENV: 'development',
        PORT: String(API_PORT),
        CORS_ORIGIN: `${WEB_ORIGIN},http://localhost:${WEB_PORT}`,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    webProc = spawn('node', ['../../node_modules/next/dist/bin/next', 'start', '--port', String(WEB_PORT)], {
      cwd: path.join(ROOT_DIR, 'apps', 'web'),
      env: {
        ...process.env,
        NODE_ENV: 'production',
        PORT: String(WEB_PORT),
        API_URL: API_ORIGIN,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    await waitForHttp(`${API_ORIGIN}/api/v1/health`);
    await waitForHttp(`${WEB_ORIGIN}/`);

    console.log('3) Auditing HTTP status codes, security headers & removed OTP routes...');
    const apiHealthRes = await fetch(`${API_ORIGIN}/api/v1/health`);
    assert.equal(apiHealthRes.status, 200);
    assert.equal(apiHealthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(apiHealthRes.headers.get('x-request-id'));
    const apiHealth = await apiHealthRes.json();
    assert.equal(apiHealth.status, 'ok');
    assert.equal(apiHealth.currency, 'INR');

    const otpRemoved = await fetch(`${API_ORIGIN}/api/v1/auth/otp/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210' }),
    });
    assert.equal(otpRemoved.status, 404);

    const unauthAdmin = await fetch(`${API_ORIGIN}/api/v1/admin/overview`);
    assert.equal(unauthAdmin.status, 401);

    const unauthOrders = await fetch(`${API_ORIGIN}/api/v1/orders/my`);
    assert.equal(unauthOrders.status, 401);

    const verifyPhoneRoute = await fetch(`${WEB_ORIGIN}/verify-phone`);
    assert.equal(verifyPhoneRoute.status, 404);

    const routesToCheck = [
      '/',
      '/shop',
      '/products/royal-varmala-bridal-preservation-frame',
      '/login',
      '/account',
      '/custom-orders',
      '/about',
      '/policies',
      '/wishlist',
      '/admin/login',
    ];

    const routeTimings = [];
    for (const route of routesToCheck) {
      const t0 = performance.now();
      const res = await fetch(`${WEB_ORIGIN}${route}`);
      const ms = Math.round(performance.now() - t0);
      assert.equal(res.status, 200, `Expected 200 on ${route}, got ${res.status}`);
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
      assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
      assert.equal(res.headers.get('cross-origin-opener-policy'), 'same-origin-allow-popups');
      assert.equal(res.headers.get('x-dns-prefetch-control'), 'off');
      routeTimings.push(`${route}=${ms}ms`);
    }
    console.log(`   -> All 10 web routes returned 200 with full security headers (${routeTimings.join(', ')})`);

    console.log('4) Launching headless Chromium via CDP for live DOM, responsive & A11y checks...');
    const chromeExe = findBrowserExecutable();
    browserProc = spawn(
      chromeExe,
      [
        '--headless=new',
        '--remote-debugging-port=0',
        '--no-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        `--user-data-dir=${userDataDir}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );

    const debugPort = await new Promise((resolve, reject) => {
      let errBuf = '';
      const timer = setTimeout(() => reject(new Error(`Chrome CDP startup timeout: ${errBuf}`)), 12000);
      browserProc.stderr.on('data', (chunk) => {
        errBuf += chunk.toString();
        const m = errBuf.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
        if (m) {
          clearTimeout(timer);
          resolve(Number(m[1]));
        }
      });
    });

    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    const pageTarget = targets.find((t) => t.type === 'page') ?? targets[0];
    assert.ok(pageTarget?.webSocketDebuggerUrl, 'No Chrome CDP page target found');

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    const navigateAndAudit = async (route, viewport) => {
      cdp.events.length = 0;
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 1,
        mobile: viewport.mobile,
      });

      const loadDone = new Promise((resolve) => {
        const handler = (evt) => {
          const msg = JSON.parse(String(evt.data));
          if (msg.method === 'Page.loadEventFired') {
            cdp.ws.removeEventListener('message', handler);
            resolve();
          }
        };
        cdp.ws.addEventListener('message', handler);
      });

      await cdp.send('Page.navigate', { url: `${WEB_ORIGIN}${route}` });
      await Promise.race([loadDone, delay(8000)]);
      await delay(450);

      const report = await cdp.evalJs(`(async () => {
        const imgs = Array.from(document.querySelectorAll('img'));
        const brokenImgs = imgs
          .filter((img) => {
            const style = getComputedStyle(img);
            return style.display !== 'none' && img.complete && img.naturalWidth === 0;
          })
          .map((img) => img.getAttribute('src'));
        const uniqueImgSrcs = Array.from(
          new Set(
            imgs
              .filter((img) => getComputedStyle(img).display !== 'none')
              .map((img) => img.currentSrc || img.getAttribute('src'))
              .filter(Boolean),
          ),
        );
        const failedImageUrls = [];
        for (const src of uniqueImgSrcs) {
          try {
            const r = await fetch(src);
            if (!r.ok) failedImageUrls.push(src + ' (' + r.status + ')');
          } catch {
            failedImageUrls.push(src + ' (fetch error)');
          }
        }
        const missingAltImgs = imgs
          .filter((img) => !img.hasAttribute('alt') || img.getAttribute('alt').trim() === '')
          .map((img) => img.getAttribute('src'));

        const controls = Array.from(document.querySelectorAll('input, select, textarea')).filter((el) => {
          const style = getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden' && el.type !== 'hidden';
        });
        const unlabeledControls = controls
          .filter((el) => {
            const hasLabel = Boolean(el.labels && el.labels.length > 0);
            const hasAria = Boolean(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby'));
            return !hasLabel && !hasAria;
          })
          .map((el) => el.outerHTML.slice(0, 120));

        return {
          lang: document.documentElement.lang,
          title: document.title,
          mainCount: document.querySelectorAll('main').length,
          h1Count: document.querySelectorAll('h1').length,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          brokenImgs,
          failedImageUrls,
          missingAltImgs,
          unlabeledControls,
          bodyText: document.body.innerText,
          hrefs: Array.from(document.querySelectorAll('a')).map((a) => a.getAttribute('href') || ''),
          hasDarkClass: document.documentElement.classList.contains('dark'),
          bodyBg: getComputedStyle(document.body).backgroundColor,
        };
      })()`);

      const uncaughtErrors = cdp.events
        .filter((e) => e.method === 'Runtime.exceptionThrown')
        .map((e) => e.params?.exceptionDetails?.text ?? 'exception');

      assert.equal(uncaughtErrors.length, 0, `JS exceptions on ${route} (${viewport.name}): ${uncaughtErrors.join('; ')}`);
      assert.equal(report.lang, 'en', `Missing lang=en on ${route}`);
      assert.ok(report.title.length > 5, `Missing title on ${route}`);
      assert.equal(report.mainCount, 1, `Expected 1 <main> on ${route}, got ${report.mainCount}`);
      assert.equal(report.h1Count, 1, `Expected 1 <h1> on ${route}, got ${report.h1Count}`);
      assert.ok(
        report.scrollWidth <= report.innerWidth + 1,
        `Horizontal overflow on ${route} @ ${viewport.name}: scrollWidth=${report.scrollWidth} > innerWidth=${report.innerWidth}`,
      );
      assert.deepEqual(report.brokenImgs, [], `Broken images on ${route} @ ${viewport.name}`);
      assert.deepEqual(report.failedImageUrls, [], `HTTP image load failures on ${route} @ ${viewport.name}`);
      assert.deepEqual(report.missingAltImgs, [], `Missing alt attributes on ${route} @ ${viewport.name}`);
      assert.deepEqual(report.unlabeledControls, [], `Unlabeled controls on ${route} @ ${viewport.name}`);

      return report;
    };

    const viewports = [
      { name: 'desktop-1440', width: 1440, height: 900, mobile: false },
      { name: 'laptop-1280', width: 1280, height: 800, mobile: false },
      { name: 'tablet-768', width: 768, height: 1024, mobile: false },
      { name: 'mobile-375', width: 375, height: 812, mobile: true },
    ];

    for (const vp of viewports) {
      const vpRoutes =
        vp.name === 'desktop-1440' || vp.name === 'mobile-375'
          ? ['/', '/shop', '/products/royal-varmala-bridal-preservation-frame', '/login', '/custom-orders', '/account', '/admin/login']
          : ['/', '/shop', '/custom-orders', '/login'];
      for (const route of vpRoutes) {
        const rep = await navigateAndAudit(route, vp);

        if (route === '/' && vp.name === 'desktop-1440') {
          assert.ok(rep.bodyText.includes('7060821370'), 'Studio WhatsApp number missing on landing page');
          assert.equal(rep.bodyText.includes('₹'), false, 'Landing page should remain price-free gallery showcase');
          assert.equal(
            rep.hrefs.some((h) => h.includes('wa.me')),
            false,
            'Direct wa.me enquiry links must stay gated until customer login/shop view',
          );
          assert.equal(
            rep.hrefs.some((h) => h.startsWith('/admin')),
            false,
            'Customer pages must never expose /admin links',
          );
        }

        if (route === '/shop' && vp.name === 'desktop-1440') {
          assert.ok(rep.bodyText.includes('₹'), 'Shop catalog must display INR ₹ prices');
        }
      }
      console.log(`   -> Viewport ${vp.name} passed zero-overflow, media load, landmark & A11y label checks.`);
    }

    // Interactive checks: Theme Toggle on / & Mobile Menu Drawer on /shop
    const desktopLanding = await navigateAndAudit('/', { name: 'desktop-1440', width: 1440, height: 900, mobile: false });
    await cdp.evalJs(`document.querySelector('button[aria-label*="theme" i]')?.click()`);
    await delay(200);
    const afterToggle = await cdp.evalJs(`({
      hasDarkClass: document.documentElement.classList.contains('dark'),
      bodyBg: getComputedStyle(document.body).backgroundColor,
    })`);
    assert.notEqual(afterToggle.hasDarkClass, desktopLanding.hasDarkClass, 'ThemeToggle must switch dark mode class');
    assert.notEqual(afterToggle.bodyBg, desktopLanding.bodyBg, 'ThemeToggle must visibly update body background');
    console.log('   -> Interactive Light/Dark theme toggle verified cleanly.');

    await navigateAndAudit('/shop', { name: 'mobile-375', width: 375, height: 812, mobile: true });
    await cdp.evalJs(`document.querySelector('button[aria-label="Toggle navigation menu"]')?.click()`);
    await delay(200);
    const mobileNavReport = await cdp.evalJs(`({
      drawerVisible: Boolean(document.querySelector('nav[aria-label="Mobile Navigation"]')),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    })`);
    assert.equal(mobileNavReport.drawerVisible, true, 'Mobile navigation drawer did not open');
    assert.ok(
      mobileNavReport.scrollWidth <= mobileNavReport.innerWidth + 1,
      'Mobile navigation drawer caused horizontal overflow',
    );
    console.log('   -> Interactive mobile 375px navigation drawer verified cleanly.');
    console.log('PHASE 09 QA & E2E VERIFICATION PASSED.');
  } catch (err) {
    console.error('QA E2E FAILURE:', err instanceof Error ? err.stack : err);
    process.exitCode = 1;
  } finally {
    cdp?.close();
    killTree(browserProc?.pid);
    killTree(webProc?.pid);
    killTree(apiProc?.pid);
    await delay(300);
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 150 });
    } catch {
      // Windows Chrome profile handles may release asynchronously after exit
    }
  }
}

await main();
process.exit(process.exitCode ?? 0);
