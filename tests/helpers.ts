import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(__dirname, '..');
const distDir = join(root, 'dist');

// Vitest injects Vite env vars (BASE_URL='/', MODE='test', NODE_ENV='test', ...) into
// process.env; if they reach the child build, Astro ignores the configured `base`.
const LEAKED = ['BASE_URL', 'MODE', 'DEV', 'PROD', 'SSR', 'NODE_ENV', 'VITEST', 'VITEST_MODE', 'TEST'];
function cleanEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  for (const key of LEAKED) delete env[key];
  return env;
}

/** Runs `npm run build`. Called only from tests/global-setup.ts (once per Vitest run). */
export function buildSite(): void {
  execSync('npm run build', { cwd: root, stdio: 'pipe', env: cleanEnv() });
}

/**
 * Returns the dist directory built by the global setup. Never builds itself, so test
 * files running in parallel workers only read `dist` and never race on it.
 */
export function buildOnce(): string {
  if (!existsSync(join(distDir, 'index.html'))) {
    throw new Error('dist/ is missing: tests/global-setup.ts should have built the site.');
  }
  return distDir;
}

/** Reads a file from dist (relative path). */
export function readDist(path: string): string {
  return readFileSync(join(buildOnce(), path), 'utf8');
}
