import { beforeAll, describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { buildOnce, readDist } from './helpers';
import { site } from '../src/data/site';

let es: Document;
let en: Document;
let esHtml: string;
let enHtml: string;

beforeAll(() => {
  buildOnce();
  esHtml = readDist('index.html');
  enHtml = readDist('en/index.html');
  es = new JSDOM(esHtml).window.document;
  en = new JSDOM(enHtml).window.document;
});

describe('base layout', () => {
  it('sets lang and hreflang alternates', () => {
    expect(es.documentElement.getAttribute('lang')).toBe('es');
    expect(en.documentElement.getAttribute('lang')).toBe('en');
    for (const doc of [es, en]) {
      const alt = (h: string) =>
        doc.querySelector(`link[rel="alternate"][hreflang="${h}"]`)?.getAttribute('href');
      expect(alt('es')).toBe('https://tomasjdev.github.io/Portafolio/');
      expect(alt('en')).toBe('https://tomasjdev.github.io/Portafolio/en/');
      expect(alt('x-default')).toBe('https://tomasjdev.github.io/Portafolio/');
    }
  });

  it('shows name and role', () => {
    for (const html of [esHtml, enHtml]) {
      expect(html).toContain('Tomás Jiménez');
      expect(html).toContain('Computer Engineering | Data Analyst');
      expect(html).toContain('computer_engineering | data_analyst');
    }
  });

  it('has the four social links with site hrefs', () => {
    for (const doc of [es, en]) {
      for (const s of site.socials) {
        const a = doc.querySelector(`a[href="${s.href}"]`);
        expect(a, s.id).not.toBeNull();
        expect(a!.getAttribute('aria-label')).toBeTruthy();
      }
    }
  });

  it('language switch links to the other language', () => {
    const toggle = (doc: Document) =>
      [...doc.querySelectorAll('a[hreflang]')].map((a) => [
        a.getAttribute('hreflang'),
        a.getAttribute('href'),
        a.getAttribute('aria-current'),
      ]);
    expect(toggle(es)).toContainEqual(['en', '/Portafolio/en/', null]);
    expect(toggle(en)).toContainEqual(['es', '/Portafolio/', null]);
    expect(toggle(es)).toContainEqual(['es', '/Portafolio/', 'true']);
    expect(toggle(en)).toContainEqual(['en', '/Portafolio/en/', 'true']);
  });

  it('has a skip link and no <img> without alt', () => {
    for (const doc of [es, en]) {
      expect(doc.querySelector('a.skip-link[href="#contenido"]')).not.toBeNull();
      expect(doc.getElementById('contenido')).not.toBeNull();
      for (const img of doc.querySelectorAll('img')) expect(img.hasAttribute('alt')).toBe(true);
    }
  });
});
