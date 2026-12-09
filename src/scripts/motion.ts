/**
 * Motion layer (progressive enhancement).
 *
 * Contract:
 * - Content is always readable without this file. The only CSS hidden state lives under
 *   `html.js:not(.motion-ready):not(.motion-fallback)` inside
 *   `@media screen and (prefers-reduced-motion: no-preference)` (see global.css), so it covers
 *   just the gap between first paint and this module running. The inline head script adds
 *   `motion-fallback` if this module never shows up.
 * - Once running, the module owns the hidden state (inline `opacity`, never `visibility`, so
 *   screen readers keep the text) and adds `motion-ready`, which switches the CSS state off.
 * - Every hidden element has several ways back to visible: its ScrollTrigger, a sweep after each
 *   scroll/refresh that reveals anything at or above the viewport, focus, hash navigation,
 *   print, the project filter, and a catch-all on errors.
 * - With `prefers-reduced-motion: reduce` (or no matchMedia) nothing is hidden or animated.
 *   If the preference flips mid-session, gsap.matchMedia reverts everything it did.
 *
 * Each section has its own entrance: About settles line by line (only the paragraphs below the
 * first viewport; the ones on screen at load are the LCP text and stay put), Experience slides out of its
 * rail while the rail draws with the scroll, Projects rise into place in grid order, Games slide
 * in from the right. All of them are short (0.5-0.7s) and only touch transform and opacity.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const READY = 'motion-ready';
const FALLBACK = 'motion-fallback';
const NO_PREFERENCE = '(prefers-reduced-motion: no-preference)';

/** Roots and elements already handled: initMotion is idempotent. */
const startedRoots = new WeakSet<ParentNode>();
const boundElements = new WeakSet<Element>();

interface Entrance {
  /** Section id. */
  id: string;
  /**
   * Leave alone the items already in the first viewport when the module runs. Used for the
   * first section: its text is the LCP candidate and is painted before this module loads
   * (global.css keeps it out of the pre-paint hidden state), so hiding it now would flash it
   * and push LCP back. Items further down still get the entrance.
   */
  skipInitialViewport?: boolean;
  hidden: gsap.TweenVars;
  shown: gsap.TweenVars;
}

const ENTRANCES: Entrance[] = [
  {
    // Paragraphs settle in reading order, like lines being set.
    id: 'about',
    skipInitialViewport: true,
    hidden: { opacity: 0, y: 12 },
    shown: { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.12 },
  },
  {
    // Entries slide out from the rail, which draws itself as you scroll (see drawRail).
    id: 'experience',
    hidden: { opacity: 0, x: -14 },
    shown: { opacity: 1, x: 0, duration: 0.6, ease: 'power2.out', stagger: 0.12 },
  },
  {
    // Cards rise into place from their bottom edge, in grid order.
    id: 'projects',
    hidden: { opacity: 0, y: 10, scale: 0.98, transformOrigin: '50% 100%' },
    shown: { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power2.out', stagger: 0.07 },
  },
  {
    // Game cards slide in from the right, one after the other.
    id: 'games',
    hidden: { opacity: 0, x: 18 },
    shown: { opacity: 1, x: 0, duration: 0.55, ease: 'power3.out', stagger: 0.1 },
  },
];

const CLEAR = 'opacity,transform,transformOrigin';

function revealEverything(root: ParentNode): void {
  const items = root.querySelectorAll<HTMLElement>('[data-reveal]');
  if (items.length) gsap.set(items, { clearProps: CLEAR });
}

export function initMotion(root: ParentNode = document): void {
  if (startedRoots.has(root)) return;
  startedRoots.add(root);
  const html = document.documentElement;

  const canAnimate =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    !html.classList.contains(FALLBACK);

  if (!canAnimate) {
    html.classList.add(READY);
    return;
  }

  try {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();
    // Runs synchronously when the query matches, so the inline hidden states are in place
    // before READY switches the CSS ones off: no flash.
    mm.add(NO_PREFERENCE, () => setup(root));
  } catch (error) {
    revealEverything(root);
    console.error('[motion] disabled:', error);
  } finally {
    html.classList.add(READY);
  }
}

/** Builds every animation and listener; returns the cleanup used by gsap.matchMedia. */
function setup(root: ParentNode): () => void {
  const pending = new Set<HTMLElement>();
  const groupOf = new Map<HTMLElement, Entrance>();
  const cleanups: Array<() => void> = [];
  const listen = (target: EventTarget, type: string, fn: (event: Event) => void) => {
    target.addEventListener(type, fn);
    cleanups.push(() => target.removeEventListener(type, fn));
  };

  const viewportHeight = () => window.innerHeight || document.documentElement.clientHeight;

  /** Shows `els` (same section). Off-screen-above elements are set at once, the rest animate. */
  const reveal = (els: HTMLElement[], animate = true) => {
    const todo = els.filter((el) => pending.has(el));
    if (!todo.length) return;
    todo.forEach((el) => pending.delete(el));
    try {
      const vh = viewportHeight();
      const visible = animate ? todo.filter((el) => el.getBoundingClientRect().bottom > 0) : [];
      const instant = todo.filter((el) => !visible.includes(el));
      if (instant.length) gsap.set(instant, { clearProps: CLEAR });
      if (visible.length) {
        const entrance = groupOf.get(visible[0])!;
        // Anything starting below the fold of a long batch should not wait for its siblings.
        const stagger = visible.every((el) => el.getBoundingClientRect().top < vh)
          ? entrance.shown.stagger
          : 0;
        gsap.to(visible, { ...entrance.shown, stagger, overwrite: 'auto', clearProps: CLEAR });
      }
    } catch {
      gsap.set(todo, { clearProps: CLEAR });
    }
  };

  /** Group elements by section and reveal each group. */
  const revealMany = (els: HTMLElement[], animate = true) => {
    const bySection = new Map<Entrance, HTMLElement[]>();
    for (const el of els) {
      const g = groupOf.get(el);
      if (!g) continue;
      bySection.set(g, [...(bySection.get(g) ?? []), el]);
    }
    bySection.forEach((group) => reveal(group, animate));
  };

  /** Safety net: anything whose top is above the bottom of the viewport must be visible. */
  const sweep = () => {
    if (!pending.size) return;
    const vh = viewportHeight();
    revealMany([...pending].filter((el) => el.getBoundingClientRect().top < vh));
  };

  // ---- Entrances -------------------------------------------------------------------
  for (const entrance of ENTRANCES) {
    const section = root.querySelector<HTMLElement>(`#${entrance.id}`);
    if (!section) continue;
    const vh = viewportHeight();
    const items = [...section.querySelectorAll<HTMLElement>('[data-reveal]')].filter(
      (el) =>
        !boundElements.has(el) &&
        !(entrance.skipInitialViewport && el.getBoundingClientRect().top < vh),
    );
    if (!items.length) continue;
    items.forEach((el) => {
      boundElements.add(el);
      pending.add(el);
      groupOf.set(el, entrance);
    });
    gsap.set(items, entrance.hidden);
    ScrollTrigger.batch(items, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => reveal(batch as HTMLElement[]),
    });
  }

  // ---- Experience rail: draws with the scroll through the timeline ----------------------
  const rail = root.querySelector<HTMLElement>('#experience [data-rail]');
  if (rail && !boundElements.has(rail)) {
    boundElements.add(rail);
    gsap.fromTo(
      rail,
      { '--rail-scale': 0 },
      {
        '--rail-scale': 1,
        ease: 'none',
        scrollTrigger: { trigger: rail, start: 'top 80%', end: 'bottom 65%', scrub: 0.4 },
      },
    );
  }

  // ---- Card hover: a small lift, on pointers that can hover (and on keyboard focus) -----
  const canHover = window.matchMedia('(hover: hover)').matches;
  root.querySelectorAll<HTMLElement>('[data-project-card]').forEach((card) => {
    if (boundElements.has(card)) return;
    boundElements.add(card);
    const lift = () => gsap.to(card, { y: -3, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    const drop = () => gsap.to(card, { y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
    if (canHover) {
      listen(card, 'pointerenter', lift);
      listen(card, 'pointerleave', drop);
    }
    listen(card, 'focusin', lift);
    listen(card, 'focusout', drop);
  });

  // ---- Ways back to visible -------------------------------------------------------------
  if (pending.size) {
    // Keyboard focus landing inside hidden content.
    listen(document, 'focusin', (event) => {
      const target = event.target;
      const host = target instanceof Element ? target.closest<HTMLElement>('[data-reveal]') : null;
      if (host) revealMany([host]);
    });

    // Hash navigation (sidebar links, back/forward): the target's content shows.
    const revealHashTarget = () => {
      let id = '';
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        return; // Malformed escape (e.g. "#%E0%A4%A"): no section can match it.
      }
      const target = id ? document.getElementById(id) : null;
      if (target) revealMany([...target.querySelectorAll<HTMLElement>('[data-reveal]')]);
    };
    listen(window, 'hashchange', revealHashTarget);
    root.querySelectorAll<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
      listen(a, 'click', () => requestAnimationFrame(revealHashTarget));
    });

    // Project filter: cards that appear answer the click with a short fade.
    root.querySelectorAll<HTMLElement>('[data-filter-bar]').forEach((bar) => {
      listen(bar, 'click', (event) => {
        if (!(event.target as Element).closest('button[data-filter]')) return;
        requestAnimationFrame(() => {
          const grid = bar.closest('[data-project-grid]');
          const shown = [...(grid?.querySelectorAll<HTMLElement>('[data-reveal]') ?? [])].filter(
            (li) => !li.hidden,
          );
          shown.forEach((el) => pending.delete(el));
          gsap.fromTo(
            shown,
            { opacity: 0, y: 6 },
            { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', stagger: 0.03, overwrite: 'auto', clearProps: CLEAR },
          );
          ScrollTrigger.refresh();
        });
      });
    });

    // Printing shows everything.
    listen(window, 'beforeprint', () => revealMany([...pending], false));

    // After each scroll stop and each layout refresh, nothing above the fold stays hidden.
    ScrollTrigger.addEventListener('scrollEnd', sweep);
    ScrollTrigger.addEventListener('refresh', sweep);
    cleanups.push(() => {
      ScrollTrigger.removeEventListener('scrollEnd', sweep);
      ScrollTrigger.removeEventListener('refresh', sweep);
    });

    revealHashTarget();
    sweep();
  }

  return () => {
    cleanups.forEach((fn) => fn());
    // matchMedia reverts the tweens; drop the bookkeeping so a later run starts clean.
    pending.clear();
    root.querySelectorAll('[data-reveal], [data-rail], [data-project-card]').forEach((el) =>
      boundElements.delete(el),
    );
  };
}
