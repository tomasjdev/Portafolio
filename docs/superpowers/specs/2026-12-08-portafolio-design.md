# Portafolio de Tomás Jiménez — diseño

Fecha: 2026-12-08

## Intención y por qué

Tomás es Ingeniero en Computación e Informática (UNAB; titulación pendiente, práctica ya terminada). Quiere un portafolio que sirva como **respaldo ordenado de todo lo que ha construido** (prácticas, universidad, proyectos a pedido, bots de Discord, juegos, automatizaciones) y que a la vez pueda mostrarse a quien lo visite. El visitante ve los proyectos y, si quiere, entra a uno para leer qué se hizo, para qué, con qué y cuál fue el rol de Tomás.

Se empieza de cero. El repo público `tomasjdev/Portafolio` (index.html antiguo, GitHub Pages) queda reemplazado por este.

## Metas

- Una página principal de una sola pantalla larga, estilo Brittany Chiang: barra lateral fija a la izquierda con nombre, cargo, enlaces y navegación por secciones; contenido a la derecha.
- Cada proyecto, práctica y juego es una **tarjeta** en la página y tiene su **propia página de detalle** con URL compartible.
- Agregar un proyecto nuevo = crear **un archivo de texto** con sus datos; no se toca el diseño.
- Aspecto profesional, hecho a mano, que **no parezca generado por IA**.
- Rápido, accesible, con buen SEO básico (es público).

## No metas

- Sin base de datos, login, panel admin ni formulario con backend (contacto = enlaces y correo).
- Sin blog por ahora.
- No migrar ni copiar el código de los proyectos: el portafolio los describe, no los aloja.
- No inventar métricas, clientes, ni logros que Tomás no haya dicho.

## Anti-metas (fracaso aunque "funcione")

- Que se vea como plantilla genérica de IA: degradados morados, tarjetas de vidrio, emojis como íconos, textos vacíos tipo "apasionado por la tecnología", animaciones que todo lo hacen aparecer con fade-up igual.
- Publicar llaves, credenciales, datos personales o enlaces a repos privados.
- Contenido falso o exagerado.

## Restricciones

- Windows, Node instalado. Despliegue estático gratuito (GitHub Pages o Vercel; Tomás ya usa ambos).
- Nada de `TeCuidoDocumentacion` (llaves Firebase) ni `NexoBuild/respaldo` (datos personales) debe copiarse al sitio. Las capturas se revisan una a una antes de incluirlas.
- **Ningún enlace a repositorios de código**, públicos ni privados (decidido por Tomás). Solo se enlaza a un sitio o demo en vivo cuando existe y es público. Los proyectos privados llevan una etiqueta "Privado" con una nota de que es por confidencialidad y privacidad de los datos usados.

## Enfoques considerados

| Enfoque | Qué es | Costo / beneficio |
|---|---|---|
| A. HTML/CSS/JS a mano | Un archivo por página | Máximo control y peso mínimo, pero cada proyecto nuevo es copiar y pegar y mantener muchas páginas |
| **B. Astro (elegido)** | Cada proyecto es un archivo Markdown con datos; Astro genera tarjeta y página de detalle; salida estática | Escala con facilidad, sigue siendo rápido y estático. Algo más de estructura inicial |
| C. Next.js | Framework completo | Excesivo para un sitio sin backend |

Tomás eligió B porque los proyectos van a seguir creciendo.

## Decisiones tomadas por Tomás

- **Estilo:** estructura tipo Brittany Chiang.
- **Paleta:** "Grafito y ámbar" (maqueta B): fondo negro suave (~#161616), texto crema (~#f2efe9), acento ámbar (~#f5a524), bordes finos grises, etiquetas de tecnología con borde ámbar, fechas y numeración en tipografía monoespaciada.
- **Cabecera:** "Tomás Jiménez" y debajo el cargo en inglés, "Computer Engineering" (o equivalente natural). Sin la palabra "estudiante". Se aclara en "Sobre mí" que la titulación está en trámite.
- **Orden de secciones:** Sobre mí → Experiencia → Proyectos → Juegos.
- **Experiencia (más reciente primero):** Banco Ripley (Jul–Sep 2026, Práctica en Arquitectura de Datos), Lider BCI (Feb–May 2026, Analista en Gobierno de Datos).
- **Proyectos:**
  - **Familia Segura / Te Cuido:** proyecto de título (UNAB, ago–dic 2025), hoy en desarrollo y mejora bajo el nombre Te Cuido. Panel web, app móvil Flutter, app Wear OS, Supabase.
  - **RPA de Power BI:** hecho en la práctica de Banco Ripley (Python + Playwright).
  - **Bitácoras, logística y finanzas:** proyecto a pedido para un trabajador en México, para el inventario y control de la empresa donde trabaja (Excel; cálculo de rendimiento, comisiones, boletas PDF).
  - **Bots de Discord:** Club 20 (en uso: tienda de premios; los admins entregan monedas a usuarios y estos las canjean en la tienda del bot), Valorant Tracker (consulta de jugadores: KDA, rango, tipo de jugador), Murphy (pausado: bot de cartas tipo Mudae, con películas, series, anime y música).
- **Juegos:** Moon Miner Tycoon (repo NeoLuna, Roblox) y "Lanza y Atrapa Animales" (carpeta `Roblox_Tycoon`, Roblox).
- **Detalle de proyecto:** descripción, para qué se hizo, rol de Tomás, stack y estado. Las capturas son opcionales.
- Tomás pide usar las skills de diseño web, animación, accesibilidad, rendimiento y SEO disponibles.

## Decisiones tomadas por mí (a revisar)

- Una página de detalle por proyecto en `/proyectos/<slug>` (y `/en/projects/<slug>`), y una sección aparte "Juegos" en la página principal (las fichas de juegos viven en la misma colección con `categoria: juego`).
- Colección de contenido de Astro con campos: título, resumen, categoría (`practica | universidad | pedido | bot | juego | automatizacion`), fechas, estado (`en-uso | completo | en-desarrollo | pausado`), stack, rol, enlace a demo en vivo (opcional), `privado` (sí/no), imágenes (opcional) y `destacado`.
- Tipografía: títulos con una sans con carácter (no Inter/Roboto), cuerpo sobrio, monoespaciada para fechas y numeración. Elegir con `frontend-design`.
- Animación sobria con GSAP (ScrollTrigger para resaltar la sección activa en la barra lateral, entradas distintas por sección, microinteracciones al pasar el cursor), con `prefers-reduced-motion` respetado.
- Responsive: en móvil la barra lateral se convierte en cabecera compacta.
- **Idioma (decidido por Tomás):** español por defecto y un selector `ES | EN` en la cabecera (barra lateral en escritorio, cabecera compacta en móvil). Rutas: español en `/`, inglés en `/en/`. Cada archivo de contenido lleva los textos en ambos idiomas. Los textos en inglés los redacta quien construye y Tomás los revisa. Recuerda la elección del visitante.
- **Despliegue (decidido por Tomás):** por ahora, dominio de GitHub Pages (`tomasjdev.github.io/Portafolio`). Por ahora solo se construye en local; no se publica nada hasta que Tomás lo apruebe. Como el sitio es 100 % estático, se puede mover a otro hosting o dominio sin rehacerlo, y se mantiene una copia local del proyecto como respaldo.

## Fuentes del contenido y visibilidad del código

La tabla indica de dónde sale el contenido y qué repos son públicos o privados. Esa visibilidad solo determina la etiqueta "Privado"; **ningún repo se enlaza**.

CV: el CV del usuario (PDF) (texto con `pdftotext -layout`; el equipo ya tiene `pdftotext`). Fuente de verdad para prácticas, formación y fechas.

| Entrada | Fuentes locales | Repo GitHub (`tomasjdev/...`) | Visibilidad |
|---|---|---|---|
| Te Cuido / Familia Segura | `D:\Programacion\TeCuidoDocumentacion\documento-base-proyecto.md`, `TeCuido`, `TeCuidoAppPhone`, `TeCuidoWatchApp`, `FamiliaSegura` | `Te-Cuido`, `TeCuidoAppPhone`, `-TeCuidoWatchApp`, `Familia-Segura---Proyecto-Titulo` | todos privados |
| RPA Power BI | `D:\Programacion\RPA\README.md` | sin repo | no enlazar código |
| Bitácoras / logística (cliente en México) | `D:\Programacion\Trans&LogisWeb` y los .xlsx de esa carpeta | `Transporte-Y-Logistica`, (repo privado de transporte del encargo) | confidencial: no nombrar a la empresa; confirmar con Tomás cuál repo corresponde antes de usarlo |
| Club 20 (bot de tienda) | repo | solo `tienda-bot-discord` | privado |
| Club 20 (web) | — | `club20-web` | **excluido**: sigue en desarrollo |
| Valorant Tracker | repo | `Bot-Discord---Valorant-Tracker` | público |
| Murphy | repo | `Murphy` | privado |
| Moon Miner Tycoon | `D:\Programacion\NeoLuna` (CLAUDE.md y docs) | `NeoLuna` | público |
| Lanza y Atrapa Animales | `D:\Programacion\Roblox_Tycoon` (docs, arte) | sin repo claro | no enlazar código |

Carpetas que **no se tocan**: `TeCuidoDocumentacion/*firebase*.json` y `google-services.json`, `NexoBuild/respaldo`, cualquier `.env`. Si una fuente no basta para escribir una ficha sin inventar, la ficha queda como borrador marcado y se le pregunta a Tomás.

## Fuente visual

La maqueta aprobada está en `D:\Programacion\Portafolio\.superpowers\brainstorm\815-1796756822\content\paletas.html` (opción B). Es la fuente de verdad de color, jerarquía y tipografía monoespaciada; los valores hex del documento son aproximados.

## Otras decisiones mías (resueltas tras la revisión)

- **Proyecto de título:** aparece en las dos secciones. En **Experiencia** como una entrada breve (ago–dic 2025, como en el CV), con la nota de que se probó con personas reales, y que enlaza a su ficha completa en **Proyectos**, donde figura como destacado con el nombre actual Te Cuido. Es mi criterio y se cambia fácil.
- **Experiencia** es una colección aparte (`experiencia`) con: empresa, cargo, fechas, resumen, viñetas y tecnologías; puede enlazar a un proyecto relacionado (Ripley → RPA).
- **Confidencialidad (decidido por Tomás):** no se nombra la empresa de México del proyecto de bitácoras (se dice "una empresa en México"). Banco Ripley y Lider BCI sí se nombran. Aun así, solo se usa lo que ya figura en el CV, sin herramientas internas ni datos del banco.
- **Grilla de Proyectos** excluye juegos y muestra todo lo demás junto, ordenado por `destacado` y fecha, con un filtro por categoría. **Juegos** es su propia sección con las fichas de `categoria: juego`.
- **El repo actual `Portafolio`:** se construye en esta carpeta local; no se hace push ni se sobrescribe la página pública hasta que Tomás apruebe el resultado.
- **Contacto y redes (decidido por Tomás):** fila de íconos en la barra lateral, como Brittany Chiang: GitHub, LinkedIn, Instagram, correo y las que él agregue. El teléfono no se publica. URLs: Instagram `https://www.instagram.com/tompics._/`, LinkedIn `https://www.linkedin.com/in/tom%C3%A1s-jim%C3%A9nez-albornoz/`, GitHub `https://github.com/tomasjdev`. El correo `jimeneztomas912@gmail.com` se muestra con el ícono de Gmail, que abre `mailto:` igual que los demás íconos redirigen a su red. Todos los enlaces viven en un solo archivo fácil de editar.
- **Rutas:** si se publica bajo `/Portafolio/`, configurar `site` y `base` de Astro y usar rutas relativas a la base.

## Pendiente para quien construya

- Redacción final de cada ficha a partir de los repos, la documentación y el CV; Tomás revisa antes de publicar.
- Elección concreta de tipografías y detalles visuales (siempre dentro de la paleta decidida).
- Estructura de carpetas, componentes y scripts de Astro.
- Qué capturas incluir (revisadas contra datos sensibles).
- Texto de "Sobre mí" (borrador a partir del CV y de lo que dijo Tomás).

## Preguntas abiertas para Tomás

Ninguna. Resueltas: sin foto de perfil; URLs de Instagram y LinkedIn recibidas.
