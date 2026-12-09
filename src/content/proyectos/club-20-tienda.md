---
titulo:
  es: 'Tienda de Club +20'
  en: 'Club +20 shop'
resumen:
  es: 'Bot de Discord con monedas y una tienda de premios, en uso en el servidor Club +20.'
  en: 'A Discord bot with coins and a prize shop, in use on the Club +20 server.'
proposito:
  es: 'Darles a los administradores del servidor una forma de premiar a los usuarios: les entregan monedas y ellos las canjean por premios en la tienda del bot.'
  en: 'To give the server admins a way to reward members: they hand out coins, and members redeem them for prizes in the bot''s shop.'
rol:
  es: 'Diseño y desarrollo.'
  en: 'Design and development.'
descripcion:
  es: |
    Los administradores dan o quitan monedas a cualquier usuario (con un motivo), crean y retiran premios, y revisan los canjes pendientes hasta marcarlos como entregados. Los usuarios consultan su saldo, ven la tienda y canjean premios con comandos slash, con autocompletado del nombre del premio.

    Los saldos y los canjes viven en Supabase. Las operaciones con monedas se hacen con funciones SQL atómicas, para que dos comandos al mismo tiempo no dejen un saldo inconsistente.

    La primera versión corría como un bot en Python con discord.py. Después agregué una versión que atiende los comandos por HTTP desde Vercel, mediante el endpoint de interacciones de Discord, y dejé un proceso mínimo que solo mantiene al bot en línea.
  en: |
    Admins give or take coins from any member (with a reason), create and remove prizes, and review pending redemptions until they mark them as delivered. Members check their balance, browse the shop and redeem prizes with slash commands, with autocomplete for the prize name.

    Balances and redemptions live in Supabase. Coin operations run as atomic SQL functions, so two commands at the same time cannot leave a balance in an inconsistent state.

    The first version ran as a Python bot with discord.py. I later added a version that handles commands over HTTP from Vercel, through Discord's interactions endpoint, and kept a minimal process whose only job is to keep the bot online.
categoria: bot
fechaInicio: '2026-09'
estado: en-uso
stack: ['Python', 'discord.py', 'JavaScript', 'Supabase', 'PostgreSQL', 'Vercel']
privado: true
imagenes: []
---
