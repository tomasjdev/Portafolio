---
titulo:
  es: 'Murphy'
  en: 'Murphy'
resumen:
  es: 'Bot de Discord para coleccionar cartas de personajes de anime, películas y series, libros y música, al estilo de Mudae.'
  en: 'A Discord bot for collecting character cards from anime, movies and TV shows, books and music, in the style of Mudae.'
proposito:
  es: 'Tener un juego de colección de cartas como Mudae, pero con comandos propios y más categorías que solo anime.'
  en: 'To have a card-collecting game like Mudae, but with its own commands and more categories than just anime.'
rol:
  es: 'Diseño y desarrollo.'
  en: 'Design and development.'
descripcion:
  es: |
    Cada tirada saca una carta al azar de una categoría (/wa anime, /ma películas y series, /la libros, /mu música). La carta tiene una edición, normal, plata u oro, con probabilidades del 90, 9 y 1 %, y copias limitadas por servidor: de cada personaje solo existe un oro. Quien tira tiene unos segundos de prioridad para reclamarla, y después puede hacerlo cualquiera.

    Cada carta vale más según su edición y suma puntos para un ranking; el nivel sube con la cantidad de cartas y desbloquea opciones del perfil. Solo se intercambian carta por carta, con un límite de diferencia de valor para evitar regalos disfrazados, y los administradores tienen comandos para ajustar las reglas, congelar a un usuario y revisar o revertir intercambios.

    Los personajes se cargan solos la primera vez desde AniList, Deezer y archivos CSV, y todo se guarda en Supabase. Tiene pruebas automáticas sobre una base de datos real. El proyecto está pausado.
  en: |
    Each roll draws a random card from one category (/wa anime, /ma movies and TV shows, /la books, /mu music). The card has an edition, normal, silver or gold, with 90, 9 and 1 % odds, and limited copies per server: each character has only one gold copy. Whoever rolls gets a few seconds of priority to claim it, and after that anyone can.

    Each card is worth more depending on its edition and adds points toward a leaderboard; your level goes up with the number of cards you own and unlocks profile options. Cards can only be traded one for one, with a cap on the value difference to prevent disguised gifts, and admins have commands to tune the rules, freeze a member and review or revert trades.

    Characters are loaded automatically on first start from AniList, Deezer and CSV files, and everything is stored in Supabase. It has automated tests that run against a real database. The project is paused.
categoria: bot
fechaInicio: '2026-10'
fechaFin: '2026-10'
estado: pausado
stack: ['Python', 'discord.py', 'Supabase', 'PostgreSQL', 'pytest']
privado: true
imagenes: []
---
