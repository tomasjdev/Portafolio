import { ui } from '../data/ui';
import type { Lang } from './i18n';

/** Splits a description into paragraphs on blank lines (CRLF-safe), trimmed, no empties. */
export function paragraphs(text: string): string[] {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n[ \t]*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export interface DemoLink {
  href: string;
  label: string;
  newTab: string;
}

/** The demo link to render, or null when there is no usable http(s) demo URL. */
export function demoLink(demo: string | undefined, lang: Lang): DemoLink | null {
  const href = demo?.trim();
  if (!href || !/^https?:\/\//i.test(href)) return null;
  return { href, label: ui[lang].viewDemo, newTab: ui[lang].newTab };
}
