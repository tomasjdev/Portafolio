import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const roots = ['src/content', 'src/data', 'src/pages'];
// Tests and docs are scanned too, except the two files that must spell the patterns out.
const metaRoots = ['tests', 'docs'];
const PATTERN_FILES = new Set(['tests/privacy.test.ts', 'tests/dist.test.ts']);

const slash = (p: string) => p.split("\\").join('/');

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// Anchored so they only match real leaks, not code (e.g. import.meta.env).
const forbidden: Array<[string, RegExp]> = [
  ['phone prefix', /\+56/],
  ['phone digits', /3424/],
  ['google api key', /AIza[0-9A-Za-z_-]{10,}/],
  ['firebase', /firebase/i],
  ['service_role', /service_role/i],
  ['.env file reference', /(?<![\w.])\.env\b/],
  ['private repo link', /github\.com\/tomasjdev\/[\w.-]+/i],
];

describe('privacy guard', () => {
  const files = roots.flatMap(walk);
  const metaFiles = metaRoots
    .flatMap(walk)
    .filter((f) => !PATTERN_FILES.has(slash(f)));
  it('scans files', () => {
    expect(Array.isArray(files)).toBe(true);
  });
  for (const [name, re] of forbidden) {
    it(`no ${name} in content/data/pages`, () => {
      const hits = files.filter((f) => re.test(readFileSync(f, 'utf8')));
      expect(hits).toEqual([]);
    });
  }
  // tests/: every generic pattern. docs/: only value-shaped leaks, because the design docs
  // legitimately name what is excluded ("firebase", "service_role", "+56" as rules).
  const testFiles = metaFiles.filter((f) => slash(f).startsWith('tests/'));
  const docFiles = metaFiles.filter((f) => slash(f).startsWith('docs/'));
  for (const [name, re] of forbidden.filter(([n]) => n !== '.env file reference')) {
    it(`no ${name} in tests (pattern-defining files excluded)`, () => {
      expect(testFiles.filter((f) => re.test(readFileSync(f, 'utf8')))).toEqual([]);
    });
  }
  const docLeaks: Array<[string, RegExp]> = [
    ['phone number', /\+56[\s-]?\d/],
    ['google api key', /AIza[0-9A-Za-z_-]{10,}/],
    ['private repo link', /github\.com\/tomasjdev\/[\w.-]+/i],
  ];
  for (const [name, re] of docLeaks) {
    it(`no ${name} value in docs`, () => {
      expect(docFiles.filter((f) => re.test(readFileSync(f, 'utf8')))).toEqual([]);
    });
  }
  it('docs phone pattern flags a number but not the "+56" rule text', () => {
    const phone = docLeaks[0][1];
    expect(phone.test('llama al +56 9 1234 5678')).toBe(true);
    expect(phone.test('fallar si coincide con `+56`, `3424`')).toBe(false);
  });
  it('scans tests and docs, and excludes only the allowlisted pattern files', () => {
    expect(testFiles.length).toBeGreaterThan(10);
    expect(testFiles).toContain(join('tests', 'content.test.ts'));
    expect(docFiles.length).toBeGreaterThan(0);
    expect(metaFiles.some((f) => PATTERN_FILES.has(slash(f)))).toBe(false);
  });
  it('pattern sanity: profile ok, repo link flagged, code not flagged', () => {
    const repo = forbidden.find(([n]) => n === 'private repo link')![1];
    expect(repo.test('https://github.com/tomasjdev')).toBe(false);
    expect(repo.test('https://github.com/tomasjdev/')).toBe(false);
    expect(repo.test('https://github.com/tomasjdev/secret-repo')).toBe(true);
    const env = forbidden.find(([n]) => n === '.env file reference')![1];
    expect(env.test('import.meta.env.BASE_URL')).toBe(false);
    expect(env.test('copia el archivo .env aquí')).toBe(true);
  });
});
