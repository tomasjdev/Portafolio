// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Astro only special-cases the root 404 (404.html). Flatten en/404/index.html (or the
// en/404.html/ folder) into en/404.html so both languages have a plain 404.html file.
/** @type {import('astro').AstroIntegration} */
const flat404 = {
  name: 'flat-en-404',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const root = fileURLToPath(dir);
      for (const folder of [`${root}en/404.html`, `${root}en/404`]) {
        const index = `${folder}/index.html`;
        if (!existsSync(index)) continue;
        renameSync(index, `${root}en/404.tmp.html`);
        rmSync(folder, { recursive: true, force: true });
        renameSync(`${root}en/404.tmp.html`, `${root}en/404.html`);
        break;
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://tomasjdev.github.io',
  base: '/Portafolio',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !/\/404\/?$/.test(page) }), flat404],
});
