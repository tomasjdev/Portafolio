import { beforeAll, describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { parse } from 'yaml';
import { readDist, buildOnce } from './helpers';
import { paragraphs } from '../src/lib/detail';
import { routeFor, switchLangPath, type Lang } from '../src/lib/i18n';
import { ui } from '../src/data/ui';

const BASE = '/Portafolio';

interface Entry {
  slug: string;
  categoria: string;
  privado: boolean;
  demo?: string;
  imagenes: boolean;
  parrafos: Record<Lang, number>;
}
const contentDir = resolve(__dirname, '../src/content/proyectos');
const entries: Entry[] = readdirSync(contentDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const text = readFileSync(join(contentDir, f), 'utf8');
    return {
      slug: basename(f, '.md'),
      categoria: text.match(/^categoria:\s*['"]?([\w-]+)/m)![1],
      privado: /^privado:\s*true\b/m.test(text),
      demo: text.match(/^demo:\s*['"]?(\S+?)['"]?\s*$/m)?.[1],
      imagenes: /^imagenes:\s*\n\s*-/m.test(text),
      parrafos: (() => {
        const d = parse(text.match(/^---\r?\n([\s\S]*?)\r?\n---/)![1]).descripcion;
        return { es: paragraphs(d.es).length, en: paragraphs(d.en).length };
      })(),
    };
  });

/** Experience entries whose `proyecto` points at an existing project render a link. */
const expDir = resolve(__dirname, '../src/content/experiencia');
const expectedExperienceLinks = readdirSync(expDir)
  .filter((f) => f.endsWith('.md'))
  .filter((f) => {
    const slug = readFileSync(join(expDir, f), 'utf8').match(/^proyecto:\s*['"]?([\w-]+)/m)?.[1];
    return slug !== undefined && entries.some((e) => e.slug === slug);
  }).length;

const file = (lang: Lang, slug: string) =>
  lang === 'es' ? `proyectos/${slug}/index.html` : `en/projects/${slug}/index.html`;
const dom = (path: string) => new JSDOM(readDist(path)).window.document;

/** Maps a built href (with base) to the file it should resolve to inside dist. */
function distFileFor(href: string): string {
  const path = href.split('#')[0].replace(/^\/Portafolio/, '');
  return join(buildOnce(), path, path.endsWith('/') ? 'index.html' : '');
}

function allHtml(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? allHtml(p) : p.endsWith('.html') ? [p] : [];
  });
}

describe('has content to test against', () => {
  // No real entry has a demo yet; the "with demo" branch is covered by the demoLink unit
  // test (tests/detail-helpers.test.ts) and by the conditional assertion below.
  it('covers private/non-private and entries without demo or images', () => {
    expect(entries.some((e) => e.privado)).toBe(true);
    expect(entries.some((e) => !e.privado)).toBe(true);
    expect(entries.some((e) => !e.demo)).toBe(true);
    expect(entries.some((e) => !e.imagenes)).toBe(true);
  });
});

describe.each(['es', 'en'] as const)('detail pages (%s)', (lang) => {
  const t = ui[lang];

  it('exists for every collection slug', () => {
    for (const e of entries) {
      expect(existsSync(join(buildOnce(), file(lang, e.slug))), e.slug).toBe(true);
    }
  });

  it('every card and experience link on the home resolves to a file in dist', () => {
    const home = dom(lang === 'es' ? 'index.html' : 'en/index.html');
    const hrefs = [
      ...home.querySelectorAll<HTMLAnchorElement>(
        '[data-project-card] a[href], #experience a[href]',
      ),
    ].map((a) => a.getAttribute('href')!);
    expect(hrefs.length).toBeGreaterThanOrEqual(entries.length + expectedExperienceLinks);
    for (const href of hrefs) {
      expect(href.startsWith(BASE + '/'), href).toBe(true);
      expect(existsSync(distFileFor(href)), href).toBe(true);
    }
  });

  describe.each(entries.map((e) => [e.slug, e] as const))('%s', (_slug, e) => {
    let doc: Document;
    beforeAll(() => {
      doc = dom(file(lang, e.slug));
    });

    it('has lang, exactly one h1 and the main content', () => {
      expect(doc.documentElement.lang).toBe(lang);
      expect(doc.querySelectorAll('h1').length).toBe(1);
      expect(doc.querySelector('main h1')).not.toBeNull();
    });

    it('language switch points to the same slug in the other language', () => {
      const other: Lang = lang === 'es' ? 'en' : 'es';
      const link = doc.querySelector<HTMLAnchorElement>(`[data-lang-choice="${other}"]`)!;
      expect(link.getAttribute('href')).toBe(routeFor(other, 'project', e.slug, BASE));
      const self = routeFor(lang, 'project', e.slug, BASE);
      expect(switchLangPath(link.getAttribute('href')!, BASE)).toBe(self);
    });

    it('hreflang alternates point to the equivalent pages', () => {
      const alt = (code: string) =>
        doc.querySelector(`link[rel="alternate"][hreflang="${code}"]`)!.getAttribute('href');
      expect(alt('es')).toContain(routeFor('es', 'project', e.slug, BASE));
      expect(alt('en')).toContain(routeFor('en', 'project', e.slug, BASE));
    });

    it('back link goes to the right home section by category', () => {
      const back = doc.querySelector<HTMLAnchorElement>('[data-back]')!;
      const section = e.categoria === 'juego' ? 'games' : 'projects';
      expect(back.getAttribute('href')).toBe(
        `${routeFor(lang, 'home', undefined, BASE)}#${section}`,
      );
    });

    it('shows the private badge and the visible note only when private', () => {
      const note = doc.querySelector('main [data-private-note]');
      const badge = doc.querySelector('main [data-private-badge]');
      if (e.privado) {
        expect(badge).not.toBeNull();
        expect(badge!.textContent!.trim()).toBe(t.private);
        expect(note!.textContent).toContain(t.privateNote);
        expect(note!.closest('.sr-only')).toBeNull();
      } else {
        expect(badge).toBeNull();
        expect(note).toBeNull();
        expect(doc.querySelector('main')!.textContent).not.toContain(t.privateNote);
      }
    });

    it('demo link only when there is a demo, never an empty href', () => {
      const html = readDist(file(lang, e.slug));
      expect(html).not.toContain('href=""');
      const demo = doc.querySelector<HTMLAnchorElement>('main [data-demo]');
      if (e.demo) {
        expect(demo!.getAttribute('href')).toBe(e.demo);
        expect(demo!.textContent).toContain(t.viewDemo);
      } else {
        expect(demo).toBeNull();
        expect(doc.querySelector('main')!.textContent).not.toMatch(/Ver demo|View demo/);
      }
    });

    it('renders each descripcion paragraph as its own <p>', () => {
      expect(e.parrafos[lang]).toBeGreaterThan(1);
      expect(doc.querySelectorAll('main .body > p').length).toBe(e.parrafos[lang]);
    });

    it('gallery images only when the entry has images', () => {
      if (!e.imagenes) expect(doc.querySelectorAll('main img').length).toBe(0);
    });
  });
});

describe('private badge on cards exposes the note accessibly', () => {
  it.each(['es', 'en'] as const)('(%s) note is text, not only a title attribute', (lang) => {
    const home = dom(lang === 'es' ? 'index.html' : 'en/index.html');
    const card = [...home.querySelectorAll('[data-project-card]')].find((c) =>
      c.querySelector('[data-private-badge]'),
    )!;
    expect(card.querySelector('[title]')).toBeNull();
    expect(card.textContent).toContain(ui[lang].privateNote);
  });
});

describe('404 pages', () => {
  it.each([
    ['es', '404.html', `${BASE}/`],
    ['en', 'en/404.html', `${BASE}/en/`],
  ] as const)('(%s) exists with lang and a link home', (lang, path, home) => {
    const doc = dom(path);
    expect(doc.documentElement.lang).toBe(lang);
    expect(doc.querySelectorAll('h1').length).toBe(1);
    expect(doc.querySelector('h1')!.textContent).toContain(ui[lang].notFound);
    expect(doc.body.textContent).toContain(ui[lang].notFoundText);
    const back = doc.querySelector<HTMLAnchorElement>('main a[data-home]')!;
    expect(back.getAttribute('href')).toBe(home);
    expect(back.textContent).toContain(ui[lang].backToHome);
  });
});

describe('no automatic redirects', () => {
  it('no HTML in dist has a meta refresh or a language redirect script', () => {
    const files = allHtml(buildOnce());
    expect(files.length).toBeGreaterThan(10);
    for (const f of files) {
      const html = readFileSync(f, 'utf8');
      expect(html, f).not.toMatch(/<meta[^>]+http-equiv=["']?refresh/i);
      expect(html, f).not.toMatch(/navigator\.language/);
      expect(html, f).not.toMatch(/location\.(replace|assign)\(|location\.href\s*=/);
    }
  });
});
