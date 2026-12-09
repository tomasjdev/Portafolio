import { describe, expect, it } from 'vitest';
import { experienciaSchema, proyectoSchema } from '../src/lib/schemas';

const bi = (s: string) => ({ es: s, en: s + ' (en)' });
const valid = () => ({
  titulo: bi('Titulo'),
  resumen: bi('Resumen'),
  proposito: bi('Proposito'),
  rol: bi('Rol'),
  descripcion: bi('Descripcion'),
  categoria: 'practica',
  fechaInicio: '2026-07',
  estado: 'completo',
  stack: ['Astro'],
  privado: false,
});

describe('proyectoSchema', () => {
  it('accepts a minimal valid entry with defaults', () => {
    const r = proyectoSchema.safeParse(valid());
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.imagenes).toEqual([]);
      expect(r.data.borrador).toBe(false);
      expect(r.data.destacado).toBe(false);
    }
  });
  it('rejects titulo missing the English translation', () => {
    const bad: any = valid();
    bad.titulo = { es: 'Solo espanol' };
    expect(proyectoSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects any bilingual field missing en', () => {
    for (const k of ['resumen', 'proposito', 'rol', 'descripcion']) {
      const bad: any = valid();
      bad[k] = { es: 'x' };
      expect(proyectoSchema.safeParse(bad).success, k).toBe(false);
    }
  });
  it('rejects bad date format and unknown category', () => {
    expect(proyectoSchema.safeParse({ ...valid(), fechaInicio: '2026-7' }).success).toBe(false);
    expect(proyectoSchema.safeParse({ ...valid(), categoria: 'otra' }).success).toBe(false);
  });
});

describe('whitespace-only strings', () => {
  it('rejects whitespace-only es or en in any proyecto bilingual field', () => {
    for (const k of ['titulo', 'resumen', 'proposito', 'rol', 'descripcion']) {
      for (const lang of ['es', 'en']) {
        const bad: any = valid();
        bad[k] = { ...bad[k], [lang]: '   ' };
        expect(proyectoSchema.safeParse(bad).success, k + '.' + lang).toBe(false);
      }
    }
  });
  it('rejects whitespace-only bullet entries and bilingual cargo/resumen in experiencia', () => {
    const exp: any = {
      empresa: 'Ripley',
      cargo: bi('Cargo'),
      resumen: bi('Resumen'),
      puntos: { es: ['a'], en: ['a'] },
      inicio: '2026-07',
      stack: ['Python'],
    };
    expect(experienciaSchema.safeParse({ ...exp, puntos: { es: ['a', '  '], en: ['a', 'b'] } }).success).toBe(false);
    expect(experienciaSchema.safeParse({ ...exp, puntos: { es: ['a'], en: [' '] } }).success).toBe(false);
    expect(experienciaSchema.safeParse({ ...exp, cargo: { es: ' ', en: 'x' } }).success).toBe(false);
    expect(experienciaSchema.safeParse({ ...exp, resumen: { es: 'x', en: ' 	 ' } }).success).toBe(false);
  });
});

describe('experienciaSchema', () => {
  const exp = () => ({
    empresa: 'Ripley',
    cargo: bi('Cargo'),
    resumen: bi('Resumen'),
    puntos: { es: ['a'], en: ['a'] },
    inicio: '2026-07',
    stack: ['Python'],
  });
  it('accepts valid', () => {
    expect(experienciaSchema.safeParse(exp()).success).toBe(true);
  });
  it('rejects missing English points', () => {
    expect(experienciaSchema.safeParse({ ...exp(), puntos: { es: ['a'] } }).success).toBe(false);
  });
});
