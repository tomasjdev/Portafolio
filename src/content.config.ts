import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { experienciaSchema, proyectoSchema } from './lib/schemas';

const proyectos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/proyectos' }),
  schema: proyectoSchema,
});

const experiencia = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/experiencia' }),
  schema: experienciaSchema,
});

export const collections = { proyectos, experiencia };
