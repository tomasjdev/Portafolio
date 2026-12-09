# Portafolio de Tomás Jiménez Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir en local un portafolio bilingüe (ES/EN) estilo Brittany Chiang, paleta "Grafito y ámbar", donde cada proyecto, práctica y juego es una tarjeta con su propia página de detalle.

**Architecture:** Sitio estático de Astro. El contenido vive en colecciones de Astro (`proyectos`, `experiencia`), un archivo por entrada con textos `es`/`en` en el frontmatter. La lógica pura (idiomas, rutas, orden, filtros, fechas) está en `src/lib/` con pruebas de Vitest; las páginas y componentes solo la usan. Las animaciones son GSAP como mejora progresiva: sin JS o con `prefers-reduced-motion`, todo el contenido sigue visible.

**Tech Stack:** Astro (última versión estable), TypeScript estricto, Vitest, GSAP + ScrollTrigger, `@fontsource` (fuentes locales), `@astrojs/sitemap`.

**Spec:** `docs/superpowers/specs/2026-12-08-portafolio-design.md` (leerlo completo antes de empezar; la maqueta aprobada está en `.superpowers/brainstorm/815-1796756822/content/paletas.html`, opción B).

## Global Constraints

- Carpeta de trabajo: `D:\Programacion\Portafolio` (no es repo git todavía; la Task 1 hace `git init`). No hacer `push`, no conectar el remoto `tomasjdev/Portafolio` ni desplegar nada hasta que Tomás apruebe el resultado.
- Paleta B: fondo ~`#161616`, texto crema ~`#f2efe9`, acento ámbar ~`#f5a524`, bordes finos grises; fechas y numeración en tipografía monoespaciada; etiquetas de tecnología con borde ámbar.
- Sin foto de perfil. Cabecera: "Tomás Jiménez" y debajo "Computer Engineering"; **nunca** la palabra "estudiante". Titulación en trámite se aclara solo en "Sobre mí".
- Secciones, en este orden: Sobre mí → Experiencia → Proyectos → Juegos. Experiencia más reciente primero: Banco Ripley, Lider BCI, Proyecto de título.
- Idiomas: español en `/`, inglés en `/en/`; selector `ES | EN` en la barra lateral (cabecera compacta en móvil). Sin redirección automática por idioma del navegador.
- **Ningún enlace a repositorios** (públicos ni privados). Solo `demo` en vivo si existe y es público. Proyectos privados con etiqueta "Privado" y nota de confidencialidad y privacidad de datos.
- No nombrar la empresa de México del proyecto de bitácoras ("una empresa en México"). Ripley y Lider BCI sí. Solo contenido respaldado por el CV o por los archivos fuente; nada inventado.
- Enlaces: Instagram `https://www.instagram.com/tompics._/`, LinkedIn `https://www.linkedin.com/in/tom%C3%A1s-jim%C3%A9nez-albornoz/`, GitHub `https://github.com/tomasjdev`, correo `mailto:jimeneztomas912@gmail.com` con ícono de Gmail. Sin teléfono. Todos en un solo archivo: `src/data/site.ts`.
- Excluidos: `TeCuidoDocumentacion/*firebase*.json`, `google-services.json`, `NexoBuild/respaldo`, cualquier `.env`, y `club20-web` (en desarrollo). Las capturas se revisan una a una antes de usarse.
- Sin emojis como íconos, sin degradados morados, sin tarjetas de vidrio, sin entradas "fade-up" idénticas en todo; los textos no usan frases vacías tipo "apasionado por la tecnología".
- Skills a usar: `frontend-design` (tipografía y detalles), `gsap-core`, `gsap-scrolltrigger`, `gsap-timeline`, `accessibility`, `core-web-vitals`, `seo`, `web-design-guidelines`.
- Los mensajes de commit terminan con la línea `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Visitar `/proyectos/no-existe/` o `/en/projects/no-existe/` → página 404 en el idioma correspondiente (test en Task 6).
2. Una entrada de contenido sin traducción al inglés → el build falla con un error claro (test en Task 2).
3. Proyecto sin `demo` ni imágenes → no hay `<a href="">` ni imagen rota (test en Task 6).
4. Cambiar de idioma estando en el detalle de un proyecto lleva al mismo proyecto en el otro idioma, y cargar la raíz nunca redirige (test en Tasks 2 y 6).
5. Sin JavaScript o con `prefers-reduced-motion`, ningún texto queda oculto (test en Task 7).
6. Con `base` = `/Portafolio/`, ningún enlace ni recurso apunta a la raíz del dominio (test en Task 9).

## File Structure

```
astro.config.mjs            site, base, i18n off (ruteo manual), sitemap
vitest.config.ts
src/content.config.ts       colecciones proyectos, experiencia
src/content/proyectos/*.md  una entrada por proyecto o juego
src/content/experiencia/*.md
src/data/site.ts            nombre, rol, redes
src/data/about.ts           texto "Sobre mí" es/en
src/data/ui.ts              textos de interfaz es/en
src/lib/i18n.ts             Lang, localize, routeFor, switchLangPath
src/lib/projects.ts         orden y filtros
src/lib/dates.ts            formatPeriod
src/styles/tokens.css, global.css
src/layouts/BaseLayout.astro
src/components/             Sidebar, LangToggle, SocialLinks, Section, ProjectCard, ExperienceItem, TechTag, PrivateBadge
src/pages/index.astro, en/index.astro, 404.astro, en/404.astro
src/pages/proyectos/[slug].astro, en/projects/[slug].astro
src/scripts/motion.ts       GSAP
tests/*.test.ts, tests/dist.test.ts (requiere build previo)
```

---

### Task 1: Andamiaje del proyecto

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `src/pages/index.astro` (placeholder)
- Modify: `docs/` y `.superpowers/` quedan como están

**Interfaces:**
- Produces: scripts `npm run dev | build | test | test:dist | check`; `astro.config.mjs` exporta `site: 'https://tomasjdev.github.io'`, `base: '/Portafolio'`, `trailingSlash: 'always'`.

- [ ] **Step 1:** En la carpeta actual, crear un proyecto Astro vacío (plantilla mínima, TypeScript estricto, sin instalar git ahí: `--no-git`) preservando `docs/` y `.superpowers/`. Añadir `vitest`, `jsdom`, `@astrojs/sitemap`, `@astrojs/check`, `typescript`.
- [ ] **Step 2:** Configurar `astro.config.mjs` con `site`, `base`, `trailingSlash: 'always'`, integración de sitemap. Añadir scripts `test` (`vitest run`), `test:dist` (`vitest run tests/dist.test.ts`), `check` (`astro check`).
- [ ] **Step 3:** `git init`, `.gitignore` con `node_modules`, `dist`, `.astro`, `.superpowers/`, `.env*`. Test: `tests/smoke.test.ts` con `expect(1+1).toBe(2)` para validar que Vitest corre.
- [ ] **Step 4:** Run `npm run test && npm run build && npm run check`. Expected: todo pasa; `dist/index.html` existe.
- [ ] **Step 5:** Commit `chore: scaffold astro project`.

### Task 2: Idiomas, fechas, orden/filtros y esquema de contenido

**Files:**
- Create: `src/lib/i18n.ts`, `src/lib/dates.ts`, `src/lib/projects.ts`, `src/content.config.ts`
- Test: `tests/i18n.test.ts`, `tests/dates.test.ts`, `tests/projects.test.ts`, `tests/schema.test.ts`

**Interfaces:**
- Produces:
  - `type Lang = 'es' | 'en'`; `const languages: Lang[]`
  - `localize<T>(value: { es: T; en: T }, lang: Lang): T`
  - `routeFor(lang: Lang, kind: 'home' | 'project', slug?: string, base?: string): string` → es: `/` y `/proyectos/<slug>/`; en: `/en/` y `/en/projects/<slug>/`; antepone `base` (por defecto `''`).
  - `switchLangPath(pathname: string, base?: string): string` → devuelve la ruta equivalente en el otro idioma (home↔home, detalle↔detalle con el mismo slug).
  - `formatPeriod(start: string, end: string | undefined, lang: Lang): string` → `"jul 2026 — sep 2026"` / `"Jul 2026 — Sep 2026"`; sin `end` → `"… — Actualidad"` / `"… — Present"`.
  - `type Categoria = 'practica' | 'universidad' | 'pedido' | 'bot' | 'juego' | 'automatizacion'`
  - `sortProjects(items)`: `destacado` primero, luego `fechaInicio` descendente; `gridProjects(items)` excluye `categoria: 'juego'`; `gameProjects(items)` solo juegos; `categoriesPresent(items): Categoria[]` en orden estable; `sortExperience(items)`: `inicio` descendente.
  - Colección `proyectos`: `titulo`, `resumen`, `proposito`, `rol`, `descripcion` = `{es: string, en: string}` (todos obligatorios, ambos idiomas); `categoria`; `fechaInicio` (`YYYY-MM`); `fechaFin?`; `estado` (`en-uso | completo | en-desarrollo | pausado`); `stack: string[]`; `demo?: url`; `privado: boolean`; `destacado: boolean` (default false); `imagenes: string[]` (default `[]`); `borrador: boolean` (default false).
  - Colección `experiencia`: `empresa`, `cargo`/`resumen` `{es,en}`, `puntos: {es: string[], en: string[]}`, `inicio`, `fin?`, `stack: string[]`, `proyecto?: string` (slug).

- [ ] **Step 1: Tests (fallan).**
  - `i18n`: `routeFor('en','project','te-cuido','/Portafolio')` es `/Portafolio/en/projects/te-cuido/`; `routeFor('es','home')` es `/`; `switchLangPath('/proyectos/te-cuido/')` es `/en/projects/te-cuido/` y su inversa; `switchLangPath('/en/','')` es `/`; con base `/Portafolio` también funciona. `localize({es:'a',en:'b'},'en')` es `'b'`.
  - `dates`: `formatPeriod('2026-07','2026-09','es')` → `jul 2026 — sep 2026`; sin fin en inglés termina en `Present`.
  - `projects`: destacado antes que no destacado aunque sea más viejo; `gridProjects` no contiene juegos; `gameProjects` solo juegos; `sortExperience` pone Ripley (2026-07) antes que BCI (2026-02).
  - `schema`: un objeto con `titulo` sin `en` es rechazado por el esquema exportado (`proyectoSchema.safeParse(...).success === false`); un objeto válido mínimo se acepta y recibe `imagenes: []`, `borrador: false`.
- [ ] **Step 2:** Run `npx vitest run`. Expected: FAIL (módulos inexistentes).
- [ ] **Step 3:** Implementar los módulos con las firmas de arriba. Exportar `proyectoSchema` y `experienciaSchema` desde un módulo importable sin Astro (`src/lib/schemas.ts`, con `zod`) y usarlos en `src/content.config.ts`.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: i18n, dates, project helpers and content schemas`.

### Task 3: Datos del sitio y prueba de privacidad

**Files:**
- Create: `src/data/site.ts`, `src/data/about.ts`, `src/data/ui.ts`
- Test: `tests/site.test.ts`, `tests/privacy.test.ts`

**Interfaces:**
- Produces: `site: { name: 'Tomás Jiménez'; role: 'Computer Engineering'; socials: Array<{ id: 'github'|'linkedin'|'instagram'|'gmail'; label: string; href: string }> }`; `about: { es: string[]; en: string[] }` (párrafos); `ui: Record<Lang, Record<UiKey, string>>` con `UiKey` que cubra: navegación (`about`, `experience`, `projects`, `games`), `private`, `privateNote`, `role`, `purpose`, `stack`, `status`, `back`, `filterAll`, `notFound`, `inProgressNote`, y los 4 estados de proyecto.

- [ ] **Step 1: Tests (fallan).**
  - `site`: las cuatro redes con los `href` exactos de Global Constraints (`gmail` es `mailto:jimeneztomas912@gmail.com`); `site.role` no contiene "estudiante"/"student"; ninguna `href` empieza con `tel:`.
  - `privacy`: recorrer `src/content/**`, `src/data/**` y `src/pages/**`; fallar si algún texto coincide con `github.com/tomasjdev/` seguido de un nombre de repo (el perfil `github.com/tomasjdev` sin más es válido), `+56`, `3424`, `firebase`, `service_role`, `AIza`, `.env`. Con las carpetas de contenido aún vacías debe pasar.
  - `ui`: ambas lenguas tienen exactamente las mismas claves.
- [ ] **Step 2:** Run `npx vitest run tests/site.test.ts tests/privacy.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implementar los tres archivos. `about`: redactar 2 a 3 párrafos en ES y EN a partir del CV (el CV del usuario (PDF), leer con `pdftotext -layout`) y de lo que dijo Tomás: ingeniero en computación e informática, práctica ya terminada, titulación en trámite, foco en datos, automatización y desarrollo; sin frases vacías.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: site data, about copy and privacy guard`.

### Task 4: Sistema de diseño, layout y barra lateral

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/components/Sidebar.astro`, `LangToggle.astro`, `SocialLinks.astro`, `Section.astro`, `TechTag.astro`
- Test: `tests/layout.test.ts` (sobre el HTML construido, ver Step 1)

**Interfaces:**
- Consumes: `site`, `ui`, `switchLangPath`, `routeFor`, `Lang`.
- Produces: `BaseLayout` con props `{ lang: Lang; title: string; description: string; altPath: string }`, que emite `<html lang>`, `<link rel="alternate" hreflang>` para ambos idiomas y `x-default`, y slot por defecto; `Sidebar` con props `{ lang: Lang; currentPath: string; activeId?: string }`; `Section` con props `{ id: string; title: string; index: string }`.

- [ ] **Step 1: Test (falla).** Función `buildHtml()` en `tests/helpers.ts` que corre `npm run build` una vez y lee `dist`. Assertions: `dist/index.html` tiene `lang="es"`, `hreflang="en"`, `hreflang="x-default"`; `dist/en/index.html` tiene `lang="en"`; ambos contienen "Tomás Jiménez" y "Computer Engineering"; contienen cuatro enlaces de redes con los `href` de `site`; el selector de idioma del español enlaza a `/Portafolio/en/` y viceversa; no hay `<img` sin `alt`.
- [ ] **Step 2:** Run el test. Expected: FAIL.
- [ ] **Step 3:** Invocar `frontend-design` y definir `tokens.css` (colores de la paleta B, escala tipográfica, espaciado) y `global.css`. Fuentes con `@fontsource` (una sans con carácter, no Inter/Roboto/Arial, para títulos; sobria para cuerpo; monoespaciada para fechas y numeración). Layout escritorio: barra lateral fija izquierda (nombre, rol, descripción corta, navegación numerada `01 …`, fila de íconos SVG propios para GitHub, LinkedIn, Instagram, Gmail, `LangToggle`); móvil: cabecera compacta con menú. Foco visible, contraste AA, `aria-current` en la sección activa.
- [ ] **Step 4:** Run `npx vitest run && npm run check`. Expected: PASS. Revisar visualmente con el navegador en ancho 1440 y 390 y comparar con la maqueta B.
- [ ] **Step 5:** Commit `feat: design tokens, base layout and sidebar`.

### Task 5: Página principal (Sobre mí, Experiencia, Proyectos, Juegos)

**Files:**
- Create: `src/components/ProjectCard.astro`, `ExperienceItem.astro`, `PrivateBadge.astro`, `src/components/ProjectGrid.astro`, `src/pages/index.astro`, `src/pages/en/index.astro`
- Test: `tests/home.test.ts`

**Interfaces:**
- Consumes: colecciones vía `getCollection`, `sortProjects`, `gridProjects`, `gameProjects`, `categoriesPresent`, `sortExperience`, `formatPeriod`, `localize`, `routeFor`, `about`.
- Produces: `ProjectCard` con props `{ lang: Lang; project: CollectionEntry<'proyectos'> }` que enlaza a `routeFor(lang,'project',slug,base)`; `ProjectGrid` con props `{ lang: Lang; projects: CollectionEntry<'proyectos'>[] }` e incluye filtro por categoría con botones `<button data-filter="<categoria>|all">` funcional con un script pequeño y, sin JS, todas las tarjetas visibles.

- [ ] **Step 1: Test (falla)** sobre el `dist`: orden de secciones `about, experience, projects, games` en ambas lenguas; en Experiencia aparece Ripley antes que Lider BCI; ningún juego aparece dentro de la grilla de Proyectos; cada tarjeta enlaza a una URL que existe en `dist`; las tarjetas `privado` muestran la etiqueta "Privado"/"Private".
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar componentes y las dos páginas (ES y EN comparten un componente `Home.astro` con prop `lang`).
- [ ] **Step 4:** Run `npx vitest run && npm run check`. Expected: PASS (con contenido de ejemplo temporal en `src/content/` marcado `borrador: true`, que la Task 8 y 9 reemplazan).
- [ ] **Step 5:** Commit `feat: home page sections in both languages`.

### Task 6: Páginas de detalle y 404

**Files:**
- Create: `src/pages/proyectos/[slug].astro`, `src/pages/en/projects/[slug].astro`, `src/pages/404.astro`, `src/pages/en/404.astro`
- Test: `tests/detail.test.ts`

**Interfaces:**
- Consumes: `proyectoSchema` data, `routeFor`, `switchLangPath`, `formatPeriod`, `ui`.
- Produces: `getStaticPaths` que genera una página por entrada en cada idioma; cada detalle muestra: título, estado, periodo, `proposito`, `rol`, `descripcion`, stack, etiqueta "Privado" con `privateNote` si aplica, enlace "Ver demo" solo si hay `demo`, galería solo si hay `imagenes`, y botón de volver a la sección Proyectos o Juegos según categoría.

- [ ] **Step 1: Test (falla)** sobre el `dist`: para cada slug existe `/proyectos/<slug>/index.html` y `/en/projects/<slug>/index.html`; el selector de idioma de cada detalle apunta al mismo slug en el otro idioma; un proyecto sin `demo` no genera ningún `href=""` ni enlace "Ver demo"; uno sin `imagenes` no genera `<img>`; existen `dist/404.html` y `dist/en/404.html`, cada uno con `lang` correcto y enlace de vuelta a su inicio; ningún HTML de `dist` contiene `<meta http-equiv="refresh"` ni script de redirección por idioma.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar las páginas. Los 404 son páginas estáticas, no rutas dinámicas.
- [ ] **Step 4:** Run `npx vitest run && npm run check`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: project detail pages and 404`.

### Task 7: Movimiento con GSAP

**Files:**
- Create: `src/scripts/motion.ts`
- Modify: `src/layouts/BaseLayout.astro` (cargar el script), `src/styles/global.css` (estados iniciales solo bajo `.js`)
- Test: `tests/motion.test.ts`

**Interfaces:**
- Produces: `initMotion(root: ParentNode = document): void` (idempotente). Hace: resaltar la sección activa en la navegación lateral con ScrollTrigger (`aria-current`), entrada distinta por sección (no el mismo fade-up en todas), microinteracciones al pasar el cursor sobre tarjetas. Si `matchMedia('(prefers-reduced-motion: reduce)')` coincide, no anima nada.

- [ ] **Step 1: Test (falla)** con Vitest + jsdom: sin JS (HTML tal cual de `dist/index.html`), ningún elemento tiene `opacity:0`/`visibility:hidden` en estilos en línea ni en clases fuera de `.js`; `initMotion` con `matchMedia` simulado como reduced-motion no crea ScrollTriggers (spy sobre `ScrollTrigger.create`); llamarla dos veces no duplica triggers.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Invocar `gsap-core`, `gsap-scrolltrigger` y `gsap-timeline`; implementar `initMotion`. `<html>` recibe la clase `js` por un script en línea mínimo; los estados iniciales ocultos solo existen bajo `.js` y bajo `@media (prefers-reduced-motion: no-preference)`. Animar solo `transform` y `opacity`.
- [ ] **Step 4:** Run `npx vitest run && npm run build`. Expected: PASS; revisar en el navegador el scroll en ambos idiomas y la consola sin errores.
- [ ] **Step 5:** Commit `feat: progressive gsap motion`.

### Task 8: Contenido: Sobre mí y Experiencia

**Files:**
- Create: `src/content/experiencia/banco-ripley.md`, `lider-bci.md`, `proyecto-de-titulo.md`
- Test: ya cubierto por `tests/schema.test.ts`, `tests/privacy.test.ts` y `tests/home.test.ts`; añadir `tests/content.test.ts`

**Interfaces:**
- Consumes: `experienciaSchema`.
- Produces: entradas con `proyecto` apuntando a los slugs `rpa-power-bi` y `te-cuido` (creados en la Task 9).

- [ ] **Step 1: Test (falla)** `tests/content.test.ts`: las tres entradas existen y validan contra `experienciaSchema`; fechas: Ripley `2026-07`→`2026-09`, BCI `2026-02`→`2026-05`, título `2025-08`→`2025-12`; el texto del proyecto de título menciona (en ambos idiomas) que se probó con personas reales; ningún `puntos` contiene la palabra "estudiante"/"student" ni nombres de herramientas internas.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Redactar cada entrada (ES y EN) a partir de las viñetas del CV, sin añadir logros. Ripley enlaza al RPA; el proyecto de título enlaza a Te Cuido.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit `content: experience entries`.

### Task 9: Contenido: Proyectos y Juegos

**Files:**
- Create en `src/content/proyectos/`: `te-cuido.md`, `rpa-power-bi.md`, `bitacoras-logistica.md`, `club-20-tienda.md`, `valorant-tracker.md`, `murphy.md`, `moon-miner-tycoon.md`, `lanza-y-atrapa-animales.md`
- Reemplaza: el contenido de ejemplo de la Task 5
- Test: ampliar `tests/content.test.ts`; crear `tests/dist.test.ts`

**Interfaces:**
- Consumes: `proyectoSchema`; fuentes de la tabla "Fuentes del contenido" del spec.
- Produces: 8 entradas. Categorías: `te-cuido` universidad (destacado, `en-desarrollo`, `privado`), `rpa-power-bi` practica/automatizacion (`privado`), `bitacoras-logistica` pedido (`privado`, "una empresa en México"), `club-20-tienda` bot (`en-uso`, `privado`), `valorant-tracker` bot (`completo`), `murphy` bot (`pausado`, `privado`), `moon-miner-tycoon` y `lanza-y-atrapa-animales` juego (`en-desarrollo` salvo que las fuentes digan otra cosa).

- [ ] **Step 1: Tests (fallan).**
  - `content`: las 8 entradas validan y ninguna menciona `club20-web`; el slug de cada `proyecto` de Experiencia existe; `bitacoras-logistica` no contiene ningún nombre de empresa (lista de verificación: cualquier mayúscula seguida de "S.A."/"Ltda"/"Inc" falla, y se revisa a mano además); `moon-miner-tycoon` y `lanza-y-atrapa-animales` son `categoria: 'juego'`.
  - `dist` (corre tras `npm run build`): ningún `href` en `dist/**/*.html` apunta a `github.com/tomasjdev/<repo>`; **Review Focus 6:** con `base` `/Portafolio`, todo `href`/`src` interno empieza por `/Portafolio/`; ningún HTML contiene `firebase`, `+56` ni `AIza`.
- [ ] **Step 2:** Run `npm run build && npx vitest run`. Expected: FAIL.
- [ ] **Step 3:** Para cada entrada, leer su fuente (carpeta `README`/docs/`CLAUDE.md` indicados en el spec) y redactar `resumen`, `proposito`, `rol` y `descripcion` en ES y EN. Datos dados por Tomás: Club 20, la tienda donde los admins entregan monedas a usuarios y estos las canjean por premios; Valorant Tracker, busca jugadores activos y muestra KDA, rango y tipo de jugador; Murphy, bot de cartas tipo Mudae con películas, series, anime y música, pausado; Te Cuido nació como Familia Segura y se probó con personas reales; bitácoras: proyecto a pedido para el inventario de la empresa de un trabajador en México (Excel, cálculo de rendimiento y comisiones, boletas en PDF). Si una fuente no basta, marcar `borrador: true` y anotar en el informe final qué falta.
- [ ] **Step 4:** Run `npm run build && npx vitest run && npm run check`. Expected: PASS.
- [ ] **Step 5:** Commit `content: projects and games`.

### Task 10: SEO, accesibilidad, rendimiento y cierre

**Files:**
- Modify: `src/layouts/BaseLayout.astro` (meta, Open Graph), `astro.config.mjs`
- Create: `public/favicon.svg`, `public/robots.txt`, `.github/workflows/deploy.yml` (sin subir)
- Test: ampliar `tests/dist.test.ts`

- [ ] **Step 1: Tests (fallan)** sobre el `dist`: cada página tiene `<title>`, `meta description`, `og:title`, `og:locale` coherente con su idioma y `<link rel="canonical">`; existe `sitemap-index.xml`; `robots.txt` apunta al sitemap; solo un `<h1>` por página; todos los íconos-enlace tienen `aria-label`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar. Invocar `seo`, `accessibility`, `core-web-vitals` y `web-design-guidelines` y corregir lo que reporten (contraste, foco, tamaños táctiles, CLS por fuentes). El workflow de GitHub Pages queda creado pero **no** se hace push ni se activa nada.
- [ ] **Step 4:** Run `npm run build && npx vitest run && npm run check`. Expected: PASS. Abrir el sitio local en ancho 1440 y 390 en ES y EN, recorrer todos los proyectos y confirmar que no hay errores en consola.
- [ ] **Step 5:** Commit `chore: seo, a11y, performance and deploy workflow (not pushed)`. Informar a Tomás: qué fichas quedan como borrador, resultados de accesibilidad y rendimiento, y esperar su aprobación antes de cualquier publicación.
