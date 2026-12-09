import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import { experienciaSchema, proyectoSchema } from '../src/lib/schemas';

const dir = resolve(__dirname, '../src/content/experiencia');

function load(slug: string): unknown {
  const text = readFileSync(resolve(dir, `${slug}.md`), 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`${slug}: missing frontmatter`);
  return parse(match[1]);
}

const expected = {
  'banco-ripley': { inicio: '2026-07', fin: '2026-09', proyecto: 'rpa-power-bi' },
  'lider-bci': { inicio: '2026-02', fin: '2026-05', proyecto: undefined },
  'proyecto-de-titulo': { inicio: '2025-08', fin: '2025-12', proyecto: 'te-cuido' },
} as const;

describe.each(Object.entries(expected))('experience entry %s', (slug, want) => {
  const data = experienciaSchema.parse(load(slug));

  it('has the exact dates and project link', () => {
    expect(data.inicio).toBe(want.inicio);
    expect(data.fin).toBe(want.fin);
    expect(data.proyecto).toBe(want.proyecto);
  });

  it('has non-empty es and en in every bilingual field and bullet list', () => {
    for (const field of [data.cargo, data.resumen]) {
      expect(field.es.trim().length).toBeGreaterThan(0);
      expect(field.en.trim().length).toBeGreaterThan(0);
    }
    for (const lang of ['es', 'en'] as const) {
      expect(data.puntos[lang].length).toBeGreaterThan(0);
      for (const p of data.puntos[lang]) expect(p.trim().length).toBeGreaterThan(0);
    }
    expect(data.puntos.es.length).toBe(data.puntos.en.length);
  });

  it('never calls the author a student', () => {
    const text = JSON.stringify([data.resumen, data.puntos, data.cargo]).toLowerCase();
    expect(text).not.toMatch(/estudiante|student/);
  });

  it('has a stack', () => {
    expect(data.stack.length).toBeGreaterThan(0);
  });
});

describe('proyecto-de-titulo', () => {
  it('mentions it was tested with real people, in both languages', () => {
    const data = experienciaSchema.parse(load('proyecto-de-titulo'));
    const es = [data.resumen.es, ...data.puntos.es].join(' ').toLowerCase();
    const en = [data.resumen.en, ...data.puntos.en].join(' ').toLowerCase();
    expect(es).toContain('personas reales');
    expect(en).toContain('real people');
  });
});

describe('experiencia collection', () => {
  it('contains exactly the three real entries (no samples)', async () => {
    const { readdirSync } = await import('node:fs');
    expect(readdirSync(dir).filter((f) => f.endsWith('.md')).sort()).toEqual([
      'banco-ripley.md',
      'lider-bci.md',
      'proyecto-de-titulo.md',
    ]);
  });
});

/* ------------------------------------------------------------------ */
/* Proyectos (Task 9): the eight real entries                          */
/* ------------------------------------------------------------------ */

const projDir = resolve(__dirname, '../src/content/proyectos');

function loadProject(slug: string): { raw: string; data: unknown } {
  const raw = readFileSync(resolve(projDir, `${slug}.md`), 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`${slug}: missing frontmatter`);
  return { raw, data: parse(match[1]) };
}

const projects = {
  'te-cuido': { categoria: 'universidad', estado: 'en-desarrollo', privado: true, destacado: true },
  'rpa-power-bi': { categoria: 'automatizacion', estado: 'completo', privado: true, destacado: false },
  'bitacoras-logistica': { categoria: 'pedido', estado: 'completo', privado: true, destacado: false },
  'club-20-tienda': { categoria: 'bot', estado: 'en-uso', privado: true, destacado: false },
  'valorant-tracker': { categoria: 'bot', estado: 'completo', privado: false, destacado: false },
  murphy: { categoria: 'bot', estado: 'pausado', privado: true, destacado: false },
  'moon-miner-tycoon': { categoria: 'juego', estado: 'en-desarrollo', privado: false, destacado: false },
  'lanza-y-atrapa-animales': { categoria: 'juego', estado: 'en-desarrollo', privado: false, destacado: false },
} as const;

describe('proyectos collection', () => {
  it('contains exactly the eight real entries (samples removed)', () => {
    const files = readdirSync(projDir).filter((f) => f.endsWith('.md')).sort();
    expect(files).toEqual(Object.keys(projects).map((s) => `${s}.md`).sort());
  });

  it('every experience `proyecto` slug exists in proyectos', () => {
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      const data = experienciaSchema.parse(load(f.replace(/\.md$/, '')));
      if (data.proyecto) expect(existsSync(resolve(projDir, `${data.proyecto}.md`)), f).toBe(true);
    }
  });

  it('no content file mentions club20-web (excluded project)', () => {
    for (const d of [projDir, dir]) {
      for (const f of readdirSync(d)) {
        expect(readFileSync(resolve(d, f), 'utf8').toLowerCase(), f).not.toContain('club20-web');
      }
    }
  });
});

describe.each(Object.entries(projects))('project entry %s', (slug, want) => {
  const { raw, data: rawData } = loadProject(slug);
  const data = proyectoSchema.parse(rawData);

  it('validates and has the expected category, status and flags', () => {
    expect(data.categoria).toBe(want.categoria);
    expect(data.estado).toBe(want.estado);
    expect(data.privado).toBe(want.privado);
    expect(data.destacado).toBe(want.destacado);
  });

  it('has non-empty es and en in every bilingual field', () => {
    for (const key of ['titulo', 'resumen', 'proposito', 'rol', 'descripcion'] as const) {
      expect(data[key].es.trim().length, `${key}.es`).toBeGreaterThan(0);
      expect(data[key].en.trim().length, `${key}.en`).toBeGreaterThan(0);
    }
  });

  it('descripcion has 2 to 4 paragraphs, the same number in es and en', () => {
    const count = (s: string) => s.trim().split(/\n\s*\n/).length;
    expect(count(data.descripcion.es)).toBeGreaterThanOrEqual(2);
    expect(count(data.descripcion.es)).toBeLessThanOrEqual(4);
    expect(count(data.descripcion.en)).toBe(count(data.descripcion.es));
  });

  it('has a stack, no demo and no images (none were provided)', () => {
    expect(data.stack.length).toBeGreaterThan(0);
    expect(data.demo).toBeUndefined();
    expect(data.imagenes).toEqual([]);
  });

  it('has a valid period (end not before start)', () => {
    if (data.fechaFin) expect(data.fechaFin >= data.fechaInicio).toBe(true);
  });

  it('never calls the author a student and links no repo', () => {
    expect(raw.toLowerCase()).not.toMatch(/estudiante|student/);
    expect(raw).not.toMatch(/github\.com/i);
  });
});

describe('bitacoras-logistica confidentiality', () => {
  const { raw } = loadProject('bitacoras-logistica');
  it('names no company (legal-suffix patterns, known names)', () => {
    expect(raw).not.toMatch(/\bS\.\s?A\.|\bLtda\b|\bInc\b\.?|\bSpA\b|\bS\.?\s?de\s?R\.?L\.?|\bC\.\s?V\.|\bLLC\b|\bCorp\b/);
  });
  it('contains no word whose SHA-256 is on the deny-list (both languages)', () => {
    // The client's name is hashed on purpose so the tracked repo never contains it.
    const DENY = new Set([
      '2f3040af00c0e66d50bf304450a74ba31694666242c743b7dee7e6a55423b084',
      '31eb288149ec29469bd41c8be94caa83db20c3e897256e2f5e65e480106a563f',
    ]);
    const sha = (s: string) => createHash('sha256').update(s).digest('hex');
    const words = raw
      .toLowerCase()
      .split(/[^\p{L}]+/u)
      .filter((w) => w.length >= 4);
    expect(words.length).toBeGreaterThan(50);
    expect(words.filter((w) => DENY.has(sha(w)))).toEqual([]);
  });
  it('refers to the client generically in both languages', () => {
    expect(raw).toContain('empresa en México');
    expect(raw).toContain('company in Mexico');
  });
});

describe('banco-ripley resumen stays within the CV', () => {
  it('mentions ingestions and the Redshift schema, not "modeling"', () => {
    const data = experienciaSchema.parse(load('banco-ripley'));
    expect(data.resumen.es).toContain('ingestas de datos');
    expect(data.resumen.es).toContain('Redshift');
    expect(data.resumen.en).toContain('Redshift');
    expect(`${data.resumen.es} ${data.resumen.en}`).not.toMatch(/modelado|modeling/i);
  });
});
