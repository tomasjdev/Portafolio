import { z } from 'astro/zod';

/** Both languages are required and must not be blank: a missing or whitespace-only `en` fails. */
const text = z.string().trim().min(1);
const bilingual = z.object({ es: text, en: text });
const bilingualList = z.object({ es: z.array(text), en: z.array(text) });
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected YYYY-MM');

export const categorias = [
  'practica',
  'universidad',
  'pedido',
  'bot',
  'juego',
  'automatizacion',
] as const;

export const proyectoSchema = z.object({
  titulo: bilingual,
  resumen: bilingual,
  proposito: bilingual,
  rol: bilingual,
  descripcion: bilingual,
  categoria: z.enum(categorias),
  fechaInicio: month,
  fechaFin: month.optional(),
  estado: z.enum(['en-uso', 'completo', 'en-desarrollo', 'pausado']),
  stack: z.array(z.string()),
  demo: z.url().optional(),
  privado: z.boolean(),
  destacado: z.boolean().default(false),
  imagenes: z.array(z.string()).default([]),
  borrador: z.boolean().default(false),
});

export const experienciaSchema = z.object({
  empresa: z.string(),
  cargo: bilingual,
  resumen: bilingual,
  puntos: bilingualList,
  inicio: month,
  fin: month.optional(),
  stack: z.array(z.string()),
  proyecto: z.string().optional(),
});

export type Proyecto = z.infer<typeof proyectoSchema>;
export type Experiencia = z.infer<typeof experienciaSchema>;
