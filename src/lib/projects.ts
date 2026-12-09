import type { categorias } from './schemas';

export type Categoria = (typeof categorias)[number];

interface ProjectLike {
  categoria: Categoria;
  fechaInicio: string;
  destacado: boolean;
}

/** Featured first, then newest start date first. Does not mutate the input. */
export function sortProjects<T extends ProjectLike>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (a.destacado !== b.destacado) return a.destacado ? -1 : 1;
    return b.fechaInicio.localeCompare(a.fechaInicio);
  });
}

export function gridProjects<T extends ProjectLike>(items: T[]): T[] {
  return items.filter((i) => i.categoria !== 'juego');
}

export function gameProjects<T extends ProjectLike>(items: T[]): T[] {
  return items.filter((i) => i.categoria === 'juego');
}

/** Unique categories in order of first appearance. */
export function categoriesPresent<T extends ProjectLike>(items: T[]): Categoria[] {
  return [...new Set(items.map((i) => i.categoria))];
}

export function sortExperience<T extends { inicio: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.inicio.localeCompare(a.inicio));
}

/**
 * In a two-column grid where wide cards take a full row, an odd number of regular cards
 * leaves one alone in the last row. Returns the index of the regular card that should span
 * the row to avoid it (the last one), or -1 when the count is even.
 */
export function spanLastIndex(items: ReadonlyArray<{ wide: boolean }>): number {
  const regular = items.flatMap((item, i) => (item.wide ? [] : [i]));
  return regular.length % 2 === 1 ? regular[regular.length - 1] : -1;
}
