import type { Lang } from '../lib/i18n';

type L = Record<Lang, string>;

export interface Service {
  id: string;
  title: L;
  text: L;
  tags: string[];
}

/** Public offer. No prices on purpose: each project is quoted after a short brief. */
export const services: Service[] = [
  {
    id: 'discord-bots',
    title: { es: 'Bots de Discord a medida', en: 'Custom Discord bots' },
    text: {
      es: 'Tiendas y economía de servidor, estadísticas de juegos, moderación y comandos propios, con base de datos y despliegue incluido.',
      en: 'Server shops and economies, game stats, moderation and custom commands, with a database and deployment included.',
    },
    tags: ['Python', 'Node.js', 'Supabase'],
  },
  {
    id: 'automation',
    title: { es: 'Automatización de procesos', en: 'Process automation' },
    text: {
      es: 'Scripts y macros que reemplazan tareas manuales: Excel y VBA, ingestas de datos, reportes y notificaciones, con documentación para que sea fácil de mantener.',
      en: 'Scripts and macros that replace manual work: Excel and VBA, data ingestion, reports and notifications, documented so they are easy to maintain.',
    },
    tags: ['Python', 'Excel/VBA', 'SQL'],
  },
  {
    id: 'web',
    title: { es: 'Páginas y landing pages', en: 'Websites and landing pages' },
    text: {
      es: 'Sitios rápidos y claros para presentar un negocio o producto, listos para publicar y fáciles de actualizar.',
      en: 'Fast, clear sites to present a business or product, ready to publish and easy to update.',
    },
    tags: ['Astro', 'JavaScript', 'Vercel'],
  },
  {
    id: 'promos',
    title: { es: 'Videos promocionales', en: 'Promo videos' },
    text: {
      es: 'Piezas cortas de motion graphics para lanzamientos, ofertas y redes sociales.',
      en: 'Short motion-graphics pieces for launches, offers and social media.',
    },
    tags: ['Motion graphics'],
  },
];
