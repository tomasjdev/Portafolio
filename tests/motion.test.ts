// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildOnce, readDist } from './helpers';

/* ------------------------------------------------------------------ */
/* (a) Static: without JS nothing is hidden                            */
/* ------------------------------------------------------------------ */

const PAGES = ['index.html', 'en/index.html', 'proyectos/valorant-tracker/index.html'];

interface CssRule {
  selector: string;
  body: string;
  /** Preludes of the enclosing at-rules, outermost first (e.g. "@media (...)"). */
  atRules: string[];
}

/** Tiny CSS walker: flat list of style rules with their enclosing at-rules. Comments removed. */
export function cssRules(css: string): CssRule[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out: CssRule[] = [];
  const stack: string[] = [];
  let buf = '';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') {
      const prelude = buf.trim();
      buf = '';
      if (prelude.startsWith('@')) {
        stack.push(prelude);
        continue;
      }
      // Style rule (or keyframe step): read its body up to the matching '}'.
      let depth = 1;
      let j = i + 1;
      for (; j < src.length && depth > 0; j++) {
        if (src[j] === '{') depth++;
        else if (src[j] === '}') depth--;
      }
      out.push({ selector: prelude, body: src.slice(i + 1, j - 1), atRules: [...stack] });
      i = j - 1;
    } else if (ch === '}') {
      stack.pop();
      buf = '';
    } else if (ch === ';' && buf.trim().startsWith('@')) {
      buf = ''; // @import / @charset statements
    } else {
      buf += ch;
    }
  }
  return out;
}

const HIDES = /(?:^|;|\s)(?:opacity\s*:\s*0(?![.\d%])|opacity\s*:\s*0%|visibility\s*:\s*hidden)/i;

/** Rules that hide content (keyframe steps are animations, not resting states). */
export function hidingRules(css: string): CssRule[] {
  return cssRules(css).filter(
    (r) => HIDES.test(r.body) && !r.atRules.some((a) => /^@(-\w+-)?keyframes/i.test(a)),
  );
}

/** True when the rule only applies with JS and without a reduced-motion preference. */
export function isMotionScoped(rule: CssRule): boolean {
  const inNoPreference = rule.atRules.some((a) =>
    /prefers-reduced-motion\s*:\s*no-preference/i.test(a),
  );
  const underJs = rule.selector
    .split(',')
    .every((s) => /^\s*(?::root)?html\.js\b/.test(s) || /^\s*\.js\b/.test(s));
  return inNoPreference && underJs;
}

function cssFor(html: string): string {
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  const linked = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"/gi)].map((m) =>
    readDist(m[1].replace(/^\/Portafolio\//, '')),
  );
  return [...inline, ...linked].join('\n');
}

describe('motion: content is visible without JS', () => {
  it('the CSS helpers find hiding rules and judge their scope', () => {
    const css = `
      .a{opacity:0}
      @keyframes k{50%{opacity:0}}
      @media (prefers-reduced-motion:no-preference){html.js .b,html.js .c{opacity:0}}
      @media (prefers-reduced-motion:no-preference){.d{visibility:hidden}}
      html.js .e{opacity:0.5}`;
    const rules = hidingRules(css);
    expect(rules.map((r) => r.selector)).toEqual(['.a', 'html.js .b,html.js .c', '.d']);
    expect(rules.map(isMotionScoped)).toEqual([false, true, false]);
  });

  it.each(PAGES)('%s: no inline style or class hides content', (page) => {
    const html = readDist(page);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    for (const el of doc.querySelectorAll<HTMLElement>('[style]')) {
      expect(el.getAttribute('style'), el.outerHTML.slice(0, 120)).not.toMatch(HIDES);
    }
    // Rendered text exists (no empty shells waiting for JS).
    expect(doc.querySelector('main')!.textContent!.trim().length).toBeGreaterThan(50);
  });

  it.each(PAGES)('%s: every CSS rule that hides content needs html.js + no-preference', (page) => {
    const offenders = hidingRules(cssFor(readDist(page))).filter((r) => !isMotionScoped(r));
    expect(offenders.map((r) => `${r.atRules.join(' ')} ${r.selector}{${r.body}}`)).toEqual([]);
  });

  it('all built CSS files respect the same rule', () => {
    const dir = join(buildOnce(), '_astro');
    const files = readdirSync(dir).filter((f) => f.endsWith('.css'));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const offenders = hidingRules(readFileSync(join(dir, f), 'utf8')).filter(
        (r) => !isMotionScoped(r),
      );
      expect(offenders.map((r) => r.selector), f).toEqual([]);
    }
  });

  it.each(['index.html', 'en/index.html'])('%s: marks reveal targets and loads the motion module', (page) => {
    const html = readDist(page);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    for (const id of ['about', 'experience', 'projects', 'games']) {
      expect(doc.querySelector(`#${id} [data-reveal]`), id).not.toBeNull();
    }
    const modules = [...doc.querySelectorAll('script[type="module"]')];
    expect(modules.some((s) => /\/Portafolio\/_astro\/|initMotion|gsap/i.test(s.outerHTML))).toBe(
      true,
    );
  });

  it('there is a CSS hidden state, and it is motion-scoped', () => {
    const rules = hidingRules(cssFor(readDist('index.html')));
    expect(rules.length).toBeGreaterThan(0);
    expect(rules.every(isMotionScoped)).toBe(true);
  });
});

/* ------------------------------------------------------------------ */
/* (b)-(d) Runtime in jsdom                                            */
/* ------------------------------------------------------------------ */

function mockMatchMedia(reduce: boolean) {
  const mm = vi.fn((query: string) => {
    const matches = /prefers-reduced-motion:\s*no-preference/.test(query)
      ? !reduce
      : /prefers-reduced-motion:\s*reduce/.test(query)
        ? reduce
        : /hover:\s*hover/.test(query);
    return {
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };
  });
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: mm });
}

function loadHome() {
  const html = readDist('index.html');
  const doc = new DOMParser().parseFromString(html, 'text/html');
  document.documentElement.className = 'js';
  document.body.innerHTML = doc.body.innerHTML;
}

describe('motion: runtime', () => {
  beforeEach(() => {
    vi.resetModules();
    loadHome();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    // @ts-expect-error cleanup of the mock
    delete window.matchMedia;
  });

  it('(b) with reduced motion it creates no ScrollTriggers and hides nothing', async () => {
    mockMatchMedia(true);
    const { gsap } = await import('gsap');
    const { ScrollTrigger } = await import('gsap/ScrollTrigger');
    const create = vi.spyOn(ScrollTrigger, 'create');
    const from = vi.spyOn(gsap, 'from');
    const fromTo = vi.spyOn(gsap, 'fromTo');
    const timeline = vi.spyOn(gsap, 'timeline');
    const { initMotion } = await import('../src/scripts/motion');
    initMotion();
    expect(create).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
    expect(fromTo).not.toHaveBeenCalled();
    expect(timeline).not.toHaveBeenCalled();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
    for (const el of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
      expect(el.style.opacity).not.toBe('0');
    }
    // The CSS hidden state is switched off for good.
    expect(document.documentElement.classList.contains('motion-ready')).toBe(true);
  });

  it('(c) calling initMotion twice does not duplicate triggers or listeners', async () => {
    mockMatchMedia(false);
    const { ScrollTrigger } = await import('gsap/ScrollTrigger');
    const { initMotion } = await import('../src/scripts/motion');
    const add = vi.spyOn(EventTarget.prototype, 'addEventListener');
    initMotion();
    const triggers = ScrollTrigger.getAll().length;
    const listeners = add.mock.calls.length;
    expect(triggers).toBeGreaterThan(0);
    initMotion();
    initMotion(document);
    expect(ScrollTrigger.getAll().length).toBe(triggers);
    expect(add.mock.calls.length).toBe(listeners);
  });

  it('(d) runs without IntersectionObserver / ResizeObserver', async () => {
    mockMatchMedia(false);
    vi.stubGlobal('IntersectionObserver', undefined);
    vi.stubGlobal('ResizeObserver', undefined);
    const { initMotion } = await import('../src/scripts/motion');
    expect(() => initMotion()).not.toThrow();
    vi.unstubAllGlobals();
  });

  it('(d) runs when matchMedia itself is missing, and then reveals everything', async () => {
    const { initMotion } = await import('../src/scripts/motion');
    expect(() => initMotion()).not.toThrow();
    expect(document.documentElement.classList.contains('motion-ready')).toBe(true);
    for (const el of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
      expect(el.style.opacity).not.toBe('0');
    }
  });

  it('(e) a malformed URL hash does not disable motion or throw', async () => {
    mockMatchMedia(false);
    window.history.replaceState(null, '', '#%E0%A4%A');
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { ScrollTrigger } = await import('gsap/ScrollTrigger');
    const { initMotion } = await import('../src/scripts/motion');
    try {
      expect(() => initMotion()).not.toThrow();
      expect(error).not.toHaveBeenCalled();
      expect(ScrollTrigger.getAll().length).toBeGreaterThan(0);
      expect(() => window.dispatchEvent(new HashChangeEvent('hashchange'))).not.toThrow();
      expect(error).not.toHaveBeenCalled();
    } finally {
      window.history.replaceState(null, '', '#');
    }
  });

  it('(f) LCP: About paragraphs already in the first viewport are never hidden', async () => {
    mockMatchMedia(false);
    const about = [...document.querySelectorAll<HTMLElement>('#about [data-reveal]')];
    expect(about.length).toBeGreaterThan(1);
    const below = about[about.length - 1];
    // First paragraphs on screen, the last one far below the fold.
    for (const el of about) {
      const top = el === below ? 5000 : 200;
      el.getBoundingClientRect = () =>
        ({ top, bottom: top + 80, left: 0, right: 600, width: 600, height: 80, x: 0, y: top }) as DOMRect;
    }
    const { gsap } = await import('gsap');
    const set = vi.spyOn(gsap, 'set');
    const { initMotion } = await import('../src/scripts/motion');
    initMotion();
    const hiddenTargets = set.mock.calls
      .filter(([, vars]) => (vars as gsap.TweenVars).opacity === 0)
      .flatMap(([targets]) => (Array.isArray(targets) ? targets : [targets]));
    for (const el of about.slice(0, -1)) expect(hiddenTargets).not.toContain(el);
    expect(hiddenTargets).toContain(below);
  });
});

describe('motion: CSS carry-overs', () => {
  it('(f) the pre-paint hidden state never covers the About section (LCP text)', () => {
    const rules = hidingRules(cssFor(readDist('index.html'))).filter((r) =>
      /\[data-reveal\]/.test(r.selector),
    );
    expect(rules.length).toBeGreaterThan(0);
    for (const r of rules) expect(r.selector).toMatch(/:not\(#about \[data-reveal\]\)/);
  });

  it('(g) print shows the experience rail fully drawn', () => {
    const rules = cssRules(cssFor(readDist('index.html'))).filter(
      (r) => r.atRules.some((a) => /@media\s+print/i.test(a)) && /\[data-rail\]/.test(r.selector),
    );
    expect(rules.map((r) => r.body).join(';')).toMatch(/--rail-scale\s*:\s*1\s*!important/);
  });
});
