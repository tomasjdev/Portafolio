export type Lang = 'es' | 'en';
export const languages: Lang[] = ['es', 'en'];

export function localize<T>(value: { es: T; en: T }, lang: Lang): T {
  return value[lang];
}

export function routeFor(
  lang: Lang,
  kind: 'home' | 'project',
  slug?: string,
  base = '',
): string {
  const prefix = base.replace(/\/+$/, '');
  if (kind === 'home') return `${prefix}${lang === 'es' ? '/' : '/en/'}`;
  return lang === 'es'
    ? `${prefix}/proyectos/${slug}/`
    : `${prefix}/en/projects/${slug}/`;
}

/** Returns the equivalent path in the other language (home<->home, detail<->detail). */
export function switchLangPath(pathname: string, base = ''): string {
  const prefix = base.replace(/\/+$/, '');
  let rest = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname;
  if (!rest.startsWith('/')) rest = `/${rest}`;

  const en = rest.match(/^\/en\/projects\/([^/]+)\/?$/);
  if (en) return routeFor('es', 'project', en[1], base);
  const es = rest.match(/^\/proyectos\/([^/]+)\/?$/);
  if (es) return routeFor('en', 'project', es[1], base);
  if (/^\/en\/?$/.test(rest)) return routeFor('es', 'home', undefined, base);
  return routeFor('en', 'home', undefined, base);
}
