/**
 * Automated accessibility audit: axe-core (WCAG 2.0/2.1/2.2 A + AA rules) on the built site,
 * served from dist/ under the /Portafolio/ base by a tiny static server, in a real Chromium
 * at desktop and mobile widths. Never builds: tests/global-setup.ts already did.
 *
 * Needs a browser: Playwright's bundled Chromium (`npx playwright install chromium`) or, as a
 * fallback, an installed Google Chrome.
 * - `npx vitest run` (default): if neither can be launched, this suite is SKIPPED with a
 *   warning that says how to enable it, so the rest of the suite stays machine-independent.
 * - `npm run test:a11y` (runs only this file) or A11Y_REQUIRED=1: strict; a missing browser
 *   FAILS the run with the same message.
 * - A11Y_BROWSER=none forces the "no browser" path (opt-out, and to check the two modes above).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { EOL } from 'node:os';
import { createRequire } from 'node:module';
import { chromium, type Browser } from 'playwright';
import { buildOnce } from './helpers';

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

// Strict when asked explicitly, or when run through `npm run test:a11y` (npm sets
// npm_lifecycle_event; this keeps the script cross-platform without cross-env).
const REQUIRED =
  process.env.A11Y_REQUIRED === '1' || process.env.npm_lifecycle_event === 'test:a11y';
const EOL_RE = /\r?\n/;
const HOW_TO =
  'a11y (axe) suite: no Chromium could be launched. Run `npx playwright install chromium` ' +
  '(or install Google Chrome) to enable it; `npm run test:a11y` makes this mandatory.';

/** Bundled Playwright Chromium if installed, otherwise the system Chrome; null if neither. */
async function launch(): Promise<{ browser: Browser | null; reasons: string[] }> {
  if (process.env.A11Y_BROWSER === 'none') return { browser: null, reasons: ['A11Y_BROWSER=none'] };
  const reasons: string[] = [];
  const attempts: Array<{ channel?: string }> = [{}, { channel: 'chrome' }];
  for (const options of attempts) {
    try {
      return { browser: await chromium.launch(options), reasons };
    } catch (error) {
      const first = String((error as Error)?.message ?? error).split(EOL_RE)[0];
      reasons.push(`${options.channel ?? 'bundled chromium'}: ${first}`);
    }
  }
  return { browser: null, reasons };
}

const launched = await launch();
const browser = launched.browser;
if (!browser) {
  const detail = [HOW_TO, ...launched.reasons].join(EOL + '  ');
  if (REQUIRED) throw new Error(detail);
  // process.stderr, not console: Vitest drops console output of a file whose tests all skip.
  process.stderr.write(`[a11y skipped] ${detail}${EOL}`);
}

let server: Server;
let origin = '';

async function startServer(): Promise<void> {
  const dist = buildOnce();
  server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://x');
    let path = decodeURIComponent(url.pathname);
    if (!path.startsWith('/Portafolio/')) {
      res.writeHead(404).end();
      return;
    }
    path = normalize(path.slice('/Portafolio'.length));
    while (path.startsWith('/') || path.startsWith(sep)) path = path.slice(1);
    let file = join(dist, path);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      res.writeHead(404, { 'content-type': TYPES['.html'] }).end(readFileSync(join(dist, '404.html')));
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  origin = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;
}

const PAGES = [
  ['home ES', '/Portafolio/'],
  ['home EN', '/Portafolio/en/'],
  ['private detail (te-cuido)', '/Portafolio/proyectos/te-cuido/'],
  ['public detail with demo (valorant-tracker, EN)', '/Portafolio/en/projects/valorant-tracker/'],
  ['draft detail (bitacoras-logistica)', '/Portafolio/proyectos/bitacoras-logistica/'],
  ['404 ES', '/Portafolio/404.html'],
  ['404 EN', '/Portafolio/en/404.html'],
] as const;

const VIEWPORTS = [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
] as const;

interface AxeResult {
  violations: Array<{ id: string; impact: string; help: string; nodes: Array<{ target: string[] }> }>;
  passes: unknown[];
}

describe.skipIf(!browser)('a11y: axe-core finds no WCAG A/AA violations', () => {
  beforeAll(startServer, 60_000);
  // Browser first, then the server it was talking to.
  afterAll(async () => {
    await browser?.close();
    await new Promise((resolve) => server?.close(resolve));
  });

  for (const [vpName, viewport] of VIEWPORTS) {
    it.each(PAGES)(`${vpName}: %s`, async (_name, path) => {
      // Reduced motion: audit the settled page (no element mid-fade skews contrast).
      const page = await browser!.newPage({ viewport, reducedMotion: 'reduce' });
      try {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto(origin + path, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        await page.addScriptTag({ content: axeSource });
        const result = (await page.evaluate(() =>
          // @ts-expect-error axe is injected above
          window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
          }),
        )) as AxeResult;
        const summary = result.violations.map(
          (v) => `${v.impact} ${v.id}: ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
        );
        expect(result.passes.length, 'axe actually ran its rules').toBeGreaterThan(15);
        expect(summary).toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await page.close();
      }
    }, 30_000);
  }
});
