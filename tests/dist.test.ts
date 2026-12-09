import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { buildOnce, readDist } from './helpers';

const BASE = '/Portafolio';

function allHtml(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? allHtml(p) : p.endsWith('.html') ? [p] : [];
  });
}

const pages = () =>
  allHtml(buildOnce()).map((f) => {
    const rel = relative(buildOnce(), f).replace(/\\/g, '/');
    return { rel, html: readDist(rel) };
  });

/** Every href/src attribute value and every srcset candidate URL in an HTML string. */
function urls(html: string): string[] {
  const out: string[] = [];
  const re = /\s(href|src|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  for (const m of html.matchAll(re)) {
    const value = m[2] ?? m[3] ?? m[4];
    if (m[1].toLowerCase() === 'srcset') {
      for (const candidate of value.split(',')) {
        const url = candidate.trim().split(/\s+/)[0];
        if (url) out.push(url);
      }
    } else {
      out.push(value);
    }
  }
  return out;
}

const isExternal = (u: string) => /^(https?:|mailto:|#|data:)/i.test(u);

describe('dist: links and leaks', () => {
  it('builds a reasonable number of pages', () => {
    expect(pages().length).toBeGreaterThan(10);
  });

  it('no href points to a repository under github.com/tomasjdev/<repo>', () => {
    for (const { rel, html } of pages()) {
      for (const u of urls(html)) {
        expect(u, rel).not.toMatch(/github\.com\/tomasjdev\/[\w.-]+/i);
      }
    }
  });

  it('Review Focus 6: every internal href/src starts with the base /Portafolio/', () => {
    let checked = 0;
    for (const { rel, html } of pages()) {
      for (const u of urls(html)) {
        if (isExternal(u)) continue;
        checked++;
        expect(u.startsWith(`${BASE}/`), `${rel}: ${u}`).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(50);
  });

  it.each([
    ['firebase', /firebase/i],
    ['phone prefix +56', /\+56/],
    ['Google API key prefix AIza', /AIza/],
    ['phone digits 3424', /3424/],
    ['service_role', /service_role/i],
  ])('no dist HTML contains %s', (_name, re) => {
    for (const { rel, html } of pages()) expect(html, rel).not.toMatch(re);
  });

  it('pattern sanity: url extraction and the external filter', () => {
    const sample = `<a href="/Portafolio/x/">a</a><img src='/img.png'><a href=#top>t</a><a href="mailto:a@b.c">m</a>`;
    expect(urls(sample)).toEqual(['/Portafolio/x/', '/img.png', '#top', 'mailto:a@b.c']);
    expect(urls(sample).filter((u) => !isExternal(u))).toEqual(['/Portafolio/x/', '/img.png']);
  });

  it('pattern sanity: srcset candidates are extracted (and flagged when outside the base)', () => {
    const sample = '<img src="/Portafolio/a.png" srcset="/Portafolio/a.png 1x, /a@2x.png 2x"><source srcset=/Portafolio/b.webp>';
    expect(urls(sample)).toEqual(['/Portafolio/a.png', '/Portafolio/a.png', '/a@2x.png', '/Portafolio/b.webp']);
    expect(urls(sample).filter((u) => !isExternal(u) && !u.startsWith(BASE + '/'))).toEqual(['/a@2x.png']);
  });
});

/* ------------------------------------------------------------------ */
/* Task 10: SEO, a11y and closing checks                               */
/* ------------------------------------------------------------------ */

const SITE = 'https://tomasjdev.github.io';
const is404 = (rel: string) => /(^|\/)404\.html$/.test(rel);
const parse = (html: string) => new JSDOM(html).window.document;
const meta = (doc: Document, key: string) =>
  doc.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.getAttribute('content') ?? null;
const LOCALE = { es: 'es_CL', en: 'en_US' } as const;

const contentDir = resolve(__dirname, '../src/content/proyectos');
const drafts = readdirSync(contentDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({
    slug: basename(f, '.md'),
    draft: /^borrador:\s*true\b/m.test(readFileSync(join(contentDir, f), 'utf8')),
  }));

describe('dist: SEO metadata on every page', () => {
  it.each(['title', 'description', 'og'])('every page has %s data', (kind) => {
    for (const { rel, html } of pages()) {
      const doc = parse(html);
      const lang = doc.documentElement.lang as 'es' | 'en';
      expect(['es', 'en'], rel).toContain(lang);
      if (kind === 'title') expect(doc.title.trim().length, rel).toBeGreaterThan(5);
      if (kind === 'description') {
        expect((meta(doc, 'description') ?? '').length, rel).toBeGreaterThan(20);
      }
      if (kind === 'og') {
        expect(meta(doc, 'og:title'), rel).toBeTruthy();
        expect(meta(doc, 'og:description'), rel).toBeTruthy();
        expect(meta(doc, 'og:type'), rel).toBeTruthy();
        expect(meta(doc, 'og:site_name'), rel).toBeTruthy();
        expect(meta(doc, 'og:locale'), rel).toBe(LOCALE[lang]);
        expect(meta(doc, 'og:locale:alternate'), rel).toBe(LOCALE[lang === 'es' ? 'en' : 'es']);
        expect(meta(doc, 'twitter:card'), rel).toMatch(/^summary/);
      }
    }
  });

  it('indexable pages have an absolute canonical under the base that matches og:url', () => {
    for (const { rel, html } of pages().filter((p) => !is404(p.rel))) {
      const doc = parse(html);
      const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
      expect(canonical, rel).toMatch(new RegExp(`^${SITE}${BASE}/`));
      expect(meta(doc, 'og:url'), rel).toBe(canonical);
      expect(meta(doc, 'robots'), rel).toBeNull();
      expect(doc.querySelectorAll('link[rel="alternate"][hreflang]').length, rel).toBe(3);
    }
  });

  it('404 pages are noindex and have no canonical, og:url or hreflang alternates', () => {
    const notFound = pages().filter((p) => is404(p.rel));
    expect(notFound.map((p) => p.rel).sort()).toEqual(['404.html', 'en/404.html']);
    for (const { rel, html } of notFound) {
      const doc = parse(html);
      expect(meta(doc, 'robots'), rel).toMatch(/noindex/);
      expect(doc.querySelector('link[rel="canonical"]'), rel).toBeNull();
      expect(doc.querySelector('link[rel="alternate"][hreflang]'), rel).toBeNull();
      expect(meta(doc, 'og:url'), rel).toBeNull();
    }
  });

  it('og:image is an absolute URL to a 1200x630 PNG that exists in dist', () => {
    for (const { rel, html } of pages()) {
      const doc = parse(html);
      const img = meta(doc, 'og:image') ?? '';
      expect(img, rel).toMatch(new RegExp(`^${SITE}${BASE}/.+\\.png$`));
      expect(existsSync(join(buildOnce(), img.slice(`${SITE}${BASE}/`.length))), rel).toBe(true);
      expect(meta(doc, 'og:image:width'), rel).toBe('1200');
      expect(meta(doc, 'og:image:height'), rel).toBe('630');
      expect(meta(doc, 'og:image:alt'), rel).toBeTruthy();
    }
  });

  it('the favicon is the on-brand SVG (amber on graphite) and icon links respect the base', () => {
    const svg = readDist('favicon.svg');
    expect(svg).toMatch(/#f5a524/i);
    expect(svg).toMatch(/#161616/i);
    for (const { rel, html } of pages()) {
      const icons = [...parse(html).querySelectorAll('link[rel~="icon"]')];
      expect(icons.length, rel).toBeGreaterThan(0);
      for (const l of icons) expect(l.getAttribute('href'), rel).toMatch(/^\/Portafolio\//);
    }
  });
});

describe('dist: sitemap and robots', () => {
  it('sitemap-index.xml exists and the sitemap lists both languages without 404s', () => {
    const index = readDist('sitemap-index.xml');
    const locs = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(0);
    const all = locs.flatMap((loc) => {
      const xml = readDist(loc.replace(`${SITE}${BASE}/`, ''));
      return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    });
    expect(all).toContain(`${SITE}${BASE}/`);
    expect(all).toContain(`${SITE}${BASE}/en/`);
    expect(all.some((u) => u.includes('/proyectos/'))).toBe(true);
    expect(all.some((u) => u.includes('/en/projects/'))).toBe(true);
    expect(all.filter((u) => /404/.test(u))).toEqual([]);
  });

  it('robots.txt allows crawling and points to the sitemap index under site+base', () => {
    const robots = readDist('robots.txt');
    expect(robots).toMatch(/^User-agent:\s*\*/m);
    expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m);
    expect(robots).toMatch(new RegExp(`^Sitemap:\\s*${SITE}${BASE}/sitemap-index\\.xml\\s*$`, 'm'));
  });

  it('.nojekyll ships with the build', () => {
    expect(existsSync(join(buildOnce(), '.nojekyll'))).toBe(true);
  });
});

describe('dist: structured data', () => {
  it.each(['index.html', 'en/index.html'])('%s has a minimal Person JSON-LD', (page) => {
    const doc = parse(readDist(page));
    const scripts = [...doc.querySelectorAll('script[type="application/ld+json"]')];
    expect(scripts).toHaveLength(1);
    const raw = scripts[0].textContent ?? '';
    const data = JSON.parse(raw);
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toBe('Person');
    expect(data.name).toBe('Tomás Jiménez');
    expect(data.jobTitle).toBeUndefined(); // the role is a field of study, not a job title
    expect(data.sameAs).toEqual([
      'https://github.com/tomasjdev',
      'https://www.linkedin.com/in/tom%C3%A1s-jim%C3%A9nez-albornoz/',
      'https://www.instagram.com/tompics._/',
    ]);
    expect(data.telephone).toBeUndefined();
    expect(raw).not.toMatch(/\+?\d[\d\s-]{7,}\d/);
  });

  it('detail and 404 pages carry no Person JSON-LD', () => {
    for (const { rel, html } of pages().filter((p) => !/^(en\/)?index\.html$/.test(p.rel))) {
      expect(html, rel).not.toMatch(/application\/ld\+json/);
    }
  });
});

/** Text exposed to assistive tech: skips aria-hidden subtrees. */
function accessibleText(el: Element): string {
  return [...el.childNodes]
    .map((n) => {
      if (n.nodeType === 3) return n.textContent ?? '';
      const e = n as Element;
      return e.getAttribute('aria-hidden') === 'true' ? '' : accessibleText(e);
    })
    .join('');
}

/** Text painted on screen: skips .sr-only. */
function visibleText(el: Element): string {
  return [...el.childNodes]
    .map((n) => {
      if (n.nodeType === 3) return n.textContent ?? '';
      const e = n as Element;
      return e.classList.contains('sr-only') ? '' : visibleText(e);
    })
    .join('');
}

describe('dist: headings and accessible names', () => {
  it('every page has exactly one <h1>', () => {
    for (const { rel, html } of pages()) {
      expect(parse(html).querySelectorAll('h1').length, rel).toBe(1);
    }
  });

  it('every link or button without text has an aria-label', () => {
    let iconOnly = 0;
    for (const { rel, html } of pages()) {
      for (const el of parse(html).querySelectorAll('a, button')) {
        if ((el.textContent ?? '').trim()) continue;
        iconOnly++;
        expect(el.getAttribute('aria-label')?.trim(), `${rel}: ${el.outerHTML.slice(0, 80)}`).toBeTruthy();
      }
    }
    expect(iconOnly).toBeGreaterThan(0);
  });

  it('WCAG 2.5.3: each section nav link accessible name contains its visible label', () => {
    const norm = (s: string) => s.toLowerCase().replace(/[_\s]+/g, ' ').trim();
    for (const page of ['index.html', 'en/index.html', 'proyectos/te-cuido/index.html']) {
      const links = [...parse(readDist(page)).querySelectorAll('[data-nav-link]')];
      expect(links.length).toBe(4);
      for (const a of links) {
        const label = norm(visibleText(a).replace(/^\s*\d+/, ''));
        expect(label.length).toBeGreaterThan(2);
        // The visible text, as typed (underscore included), is what voice users will say.
        expect(norm(accessibleText(a)), `${page}: "${visibleText(a)}"`).toContain(label);
        expect(accessibleText(a), page).not.toMatch(/_/);
        // The painted words are the spoken ones: no hidden duplicate label standing in.
        for (const sr of a.querySelectorAll('.sr-only')) {
          expect(sr.textContent?.trim(), page).toBe('');
        }
      }
    }
  });

  it('pattern sanity: accessible vs visible text helpers', () => {
    const a = parse(
      '<a><span aria-hidden="true">01</span><span>sobre</span><span aria-hidden="true">_</span><span class="sr-only"> </span><span>mí</span></a>',
    ).querySelector('a')!;
    expect(accessibleText(a)).toBe('sobre mí');
    expect(visibleText(a)).toBe('01sobre_mí');
  });
});

describe('dist: language of English text on Spanish pages', () => {
  it('the ES home sidebar role (visible and sr-only) is marked lang="en"; the EN home needs no marker', () => {
    const es = parse(readDist('index.html'));
    const roleEls = [...es.querySelectorAll('.sidebar .role > span')];
    expect(roleEls.length).toBe(2);
    for (const el of roleEls) expect(el.getAttribute('lang'), el.outerHTML).toBe('en');
    const sr = es.querySelector('.sidebar .role .sr-only');
    expect(sr?.getAttribute('lang')).toBe('en');
    expect(sr?.textContent).toBe('Computer Engineering | Data Analyst');
    for (const el of parse(readDist('en/index.html')).querySelectorAll('.sidebar .role > span')) {
      expect(el.hasAttribute('lang')).toBe(false);
    }
  });
});

describe('dist: draft badge', () => {
  it('sanity: entries exist and the draft detector reads the content files (zero drafts is fine)', () => {
    expect(drafts.length).toBeGreaterThan(5);
    expect(drafts.some((d) => !d.draft)).toBe(true);
  });

  it.each([
    ['es', 'index.html', 'Borrador'],
    ['en', 'en/index.html', 'Draft'],
  ])('%s home: only draft cards show the badge', (_lang, page, label) => {
    const doc = parse(readDist(page));
    for (const { slug, draft } of drafts) {
      const card = doc.querySelector(`[data-project-card][data-slug="${slug}"]`);
      expect(card, slug).not.toBeNull();
      const badge = card!.querySelector('[data-draft-badge]');
      if (draft) expect(badge?.textContent?.trim(), slug).toBe(label);
      else expect(badge, slug).toBeNull();
    }
  });

  it.each([
    ['es', (s: string) => `proyectos/${s}/index.html`, 'Borrador'],
    ['en', (s: string) => `en/projects/${s}/index.html`, 'Draft'],
  ])('%s details: only draft entries show the badge', (_lang, file, label) => {
    for (const { slug, draft } of drafts) {
      const badge = parse(readDist(file(slug))).querySelector('main [data-draft-badge]');
      if (draft) expect(badge?.textContent?.trim(), slug).toBe(label);
      else expect(badge, slug).toBeNull();
    }
  });
});

describe('repo: deploy workflow (created, not pushed)', () => {
  it('uses withastro/action and actions/deploy-pages with Node 22', () => {
    const file = resolve(__dirname, '../.github/workflows/deploy.yml');
    expect(existsSync(file)).toBe(true);
    const wf = readFileSync(file, 'utf8');
    expect(wf).toMatch(/uses:\s*withastro\/action@/);
    expect(wf).toMatch(/uses:\s*actions\/deploy-pages@/);
    expect(wf).toMatch(/node-version:\s*['"]?22/);
    expect(wf).toMatch(/pages:\s*write/);
    expect(wf).toMatch(/id-token:\s*write/);
  });
});
