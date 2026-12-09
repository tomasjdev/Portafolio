import { describe, expect, it } from 'vitest';
import { demoLink, paragraphs } from '../src/lib/detail';
import { ui } from '../src/data/ui';

describe('paragraphs', () => {
  it('splits on blank lines, trims, drops empties and keeps single newlines inside a paragraph', () => {
    expect(paragraphs('Uno.\n\nDos\ncontinúa.\n\n\n  Tres.  \n')).toEqual([
      'Uno.',
      'Dos\ncontinúa.',
      'Tres.',
    ]);
  });
  it('handles CRLF and a single paragraph', () => {
    expect(paragraphs('A\r\n\r\nB')).toEqual(['A', 'B']);
    expect(paragraphs('Solo uno.')).toEqual(['Solo uno.']);
  });
});

// The real entries have no demo, so the dist tests only exercise the "no demo" branch.
// This covers the "with demo" branch at the helper the detail page renders from.
describe('demoLink', () => {
  it.each(['es', 'en'] as const)('(%s) returns href and localized labels for an http(s) demo', (lang) => {
    expect(demoLink('https://example.com/demo', lang)).toEqual({
      href: 'https://example.com/demo',
      label: ui[lang].viewDemo,
      newTab: ui[lang].newTab,
    });
  });
  it('returns null when there is no usable demo (never an empty href)', () => {
    expect(demoLink(undefined, 'es')).toBeNull();
    expect(demoLink('', 'es')).toBeNull();
    expect(demoLink('   ', 'en')).toBeNull();
    expect(demoLink('javascript:alert(1)', 'en')).toBeNull();
  });
});
