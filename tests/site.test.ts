import { describe, expect, it } from 'vitest';
import { site } from '../src/data/site';
import { about } from '../src/data/about';
import { ui } from '../src/data/ui';

describe('site', () => {
  it('has the four socials with exact hrefs', () => {
    expect(site.socials.map((s) => [s.id, s.href])).toEqual([
      ['github', 'https://github.com/tomasjdev'],
      ['linkedin', 'https://www.linkedin.com/in/tom%C3%A1s-jim%C3%A9nez-albornoz/'],
      ['instagram', 'https://www.instagram.com/tompics._/'],
      ['gmail', 'mailto:jimeneztomas912@gmail.com'],
    ]);
    for (const s of site.socials) expect(s.label.length).toBeGreaterThan(0);
  });
  it('role is Computer Engineering | Data Analyst, never student', () => {
    expect(site.name).toBe('Tomás Jiménez');
    expect(site.role).toBe('Computer Engineering | Data Analyst');
    expect(site.role).not.toMatch(/estudiante|student/i);
  });
  it('has no tel: links', () => {
    for (const s of site.socials) expect(s.href.startsWith('tel:')).toBe(false);
  });
});

describe('about', () => {
  it('has 2-3 paragraphs per language, without "estudiante"/"student"', () => {
    for (const lang of ['es', 'en'] as const) {
      expect(about[lang].length).toBeGreaterThanOrEqual(2);
      expect(about[lang].length).toBeLessThanOrEqual(3);
      expect(about[lang].join(' ')).not.toMatch(/estudiante|student/i);
    }
  });
});

describe('ui', () => {
  it('both languages have exactly the same keys', () => {
    expect(Object.keys(ui.en).sort()).toEqual(Object.keys(ui.es).sort());
  });
  it('covers required keys', () => {
    const required = [
      'about', 'experience', 'projects', 'games', 'private', 'privateNote', 'role',
      'purpose', 'stack', 'status', 'filterAll', 'notFound',
      'statusInUse', 'statusComplete', 'statusInDevelopment', 'statusPaused',
    ];
    for (const k of required) expect(ui.es).toHaveProperty(k);
  });
  it('has no empty strings', () => {
    for (const lang of ['es', 'en'] as const)
      for (const v of Object.values(ui[lang])) expect(v.trim()).not.toBe('');
  });
});
