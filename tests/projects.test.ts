import { describe, expect, it } from 'vitest';
import {
  categoriesPresent,
  gameProjects,
  gridProjects,
  sortExperience,
  sortProjects,
  spanLastIndex,
} from '../src/lib/projects';

const p = (slug: string, categoria: string, fechaInicio: string, destacado = false) =>
  ({ slug, categoria, fechaInicio, destacado }) as any;

const items = [
  p('old-featured', 'practica', '2024-01', true),
  p('new', 'bot', '2026-05'),
  p('game', 'juego', '2026-06'),
  p('mid', 'practica', '2025-03'),
];

describe('projects helpers', () => {
  it('featured first even if older, then newest first', () => {
    expect(sortProjects(items).map((i) => i.slug)).toEqual(['old-featured', 'game', 'new', 'mid']);
  });
  it('does not mutate input', () => {
    const copy = [...items];
    sortProjects(items);
    expect(items).toEqual(copy);
  });
  it('grid excludes games', () => {
    expect(gridProjects(items).some((i) => i.categoria === 'juego')).toBe(false);
    expect(gridProjects(items)).toHaveLength(3);
  });
  it('gameProjects only games', () => {
    expect(gameProjects(items).map((i) => i.slug)).toEqual(['game']);
  });
  it('categoriesPresent is stable and unique', () => {
    expect(categoriesPresent(items)).toEqual(['practica', 'bot', 'juego']);
  });
  it('spanLastIndex: spans the last regular card only when the regular count is odd', () => {
    const w = (wide: boolean) => ({ wide });
    // Featured + 5 -> last one spans (no orphan in a two-column grid).
    expect(spanLastIndex([w(true), w(false), w(false), w(false), w(false), w(false)])).toBe(5);
    // Featured + 4 -> even, nothing spans.
    expect(spanLastIndex([w(true), w(false), w(false), w(false), w(false)])).toBe(-1);
    expect(spanLastIndex([w(false), w(false)])).toBe(-1);
    expect(spanLastIndex([w(false), w(false), w(false)])).toBe(2);
    // A single card spans (fills the row); only wide cards -> nothing.
    expect(spanLastIndex([w(false)])).toBe(0);
    expect(spanLastIndex([w(true)])).toBe(-1);
    expect(spanLastIndex([])).toBe(-1);
  });
  it('sortExperience puts newest first', () => {
    const exp = [
      { empresa: 'BCI', inicio: '2026-02' },
      { empresa: 'Ripley', inicio: '2026-07' },
    ] as any[];
    expect(sortExperience(exp).map((e) => e.empresa)).toEqual(['Ripley', 'BCI']);
  });
});
