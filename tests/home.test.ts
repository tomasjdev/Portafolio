import { beforeAll, describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { readDist } from './helpers';
import { routeFor, type Lang } from '../src/lib/i18n';
import { ui } from '../src/data/ui';

const BASE = '/Portafolio';

/** Minimal frontmatter reader: only the top-level scalar keys the test needs. */
interface Entry {
  slug: string;
  categoria: string;
  privado: boolean;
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
const games = entries.filter((e) => e.categoria === 'juego');
const nonGames = entries.filter((e) => e.categoria !== 'juego');

const docs = {} as Record<Lang, Document>;
beforeAll(() => {
  docs.es = new JSDOM(readDist('index.html')).window.document;
  docs.en = new JSDOM(readDist('en/index.html')).window.document;
});

const cardsIn = (doc: Document, sectionId: string) =>
  [...doc.querySelectorAll<HTMLElement>(`#${sectionId} [data-project-card]`)];
const slugsIn = (doc: Document, sectionId: string) =>
  cardsIn(doc, sectionId).map((c) => c.dataset.slug);

describe.each(['es', 'en'] as const)('home page (%s)', (lang) => {
  const doc = () => docs[lang];

  it('has sample content to test against (games and non-games)', () => {
    expect(games.length).toBeGreaterThan(0);
    expect(nonGames.length).toBeGreaterThan(1);
  });

  it('renders sections in order: about, experience, projects, games, services', () => {
    const ids = [...doc().querySelectorAll('main section[data-section]')].map((s) => s.id);
    expect(ids).toEqual(['about', 'experience', 'projects', 'games', 'services']);
  });

  it('lists Ripley, then Lider BCI, then the capstone project in Experience', () => {
    const text = doc().getElementById('experience')!.textContent!;
    const ripley = text.indexOf('Ripley');
    const bci = text.indexOf('Lider BCI');
    expect(ripley).toBeGreaterThan(-1);
    expect(bci).toBeGreaterThan(-1);
    expect(ripley).toBeLessThan(bci);
    const thesis = text.indexOf('Universidad Andrés Bello');
    expect(thesis).toBeGreaterThan(bci);
  });

  it('keeps games out of the Projects grid and puts them in Games', () => {
    const grid = slugsIn(doc(), 'projects');
    expect(grid.sort()).toEqual(nonGames.map((e) => e.slug).sort());
    for (const g of games) expect(grid).not.toContain(g.slug);
    expect(slugsIn(doc(), 'games').sort()).toEqual(games.map((e) => e.slug).sort());
  });

  it('each card is one link to its detail route', () => {
    const cards = [...doc().querySelectorAll<HTMLElement>('[data-project-card]')];
    expect(cards.length).toBe(entries.length);
    for (const card of cards) {
      const links = card.querySelectorAll('a[href]');
      expect(links.length, card.dataset.slug).toBe(1);
      expect(links[0].getAttribute('href')).toBe(
        routeFor(lang, 'project', card.dataset.slug, BASE),
      );
    }
  });

  it('shows the private badge exactly on private cards', () => {
    for (const card of doc().querySelectorAll<HTMLElement>('[data-project-card]')) {
      const entry = entries.find((e) => e.slug === card.dataset.slug)!;
      const badge = card.querySelector('[data-private-badge]');
      if (entry.privado) {
        expect(badge, entry.slug).not.toBeNull();
        expect(badge!.textContent!.trim()).toBe(ui[lang].private);
      } else {
        expect(badge, entry.slug).toBeNull();
      }
    }
  });

  it('has a filter with "all" plus only the categories present in the grid', () => {
    const filters = [
      ...doc().querySelectorAll<HTMLButtonElement>('#projects button[data-filter]'),
    ].map((b) => b.dataset.filter);
    const expected = ['all', ...new Set(nonGames.map((e) => e.categoria))];
    expect(filters[0]).toBe('all');
    expect([...filters].sort()).toEqual([...expected].sort());
    expect(filters).not.toContain('juego');
  });

  it('without JS every card is visible and the filter is hidden', () => {
    for (const card of doc().querySelectorAll('[data-project-card]')) {
      expect(card.closest('[hidden]')).toBeNull();
    }
    const filter = doc().querySelector('#projects [data-filter-bar]');
    expect(filter).not.toBeNull();
    expect(filter!.hasAttribute('hidden')).toBe(true);
  });

  it('marks no nav link as current in the static HTML (scroll spy sets it)', () => {
    expect(doc().querySelectorAll('[data-nav-link][aria-current]').length).toBe(0);
  });

  it('links an experience to its project only when that project exists', () => {
    const exp = doc().getElementById('experience')!;
    for (const a of exp.querySelectorAll('a[href]')) {
      const slug = a.getAttribute('href')!.match(/\/(?:proyectos|projects)\/([^/]+)\/$/)?.[1];
      expect(entries.map((e) => e.slug)).toContain(slug);
    }
    expect(exp.querySelectorAll('a[href]').length).toBe(expectedExperienceLinks);
  });

  it('has exactly one h1 and h3 card titles under h2 sections', () => {
    expect(doc().querySelectorAll('h1').length).toBe(1);
    for (const card of doc().querySelectorAll('[data-project-card]')) {
      expect(card.querySelector('h3')).not.toBeNull();
    }
  });
});
