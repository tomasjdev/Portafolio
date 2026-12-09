---
titulo:
  es: 'Valorant Tracker'
  en: 'Valorant Tracker'
resumen:
  es: 'Bot de Discord que busca a un jugador de Valorant y muestra su rango, su mejor rango histórico y el KDA de sus últimas partidas.'
  en: 'A Discord bot that looks up a Valorant player and shows their rank, their peak rank and the KDA from their recent matches.'
proposito:
  es: 'Saber de un vistazo, sin salir de Discord, qué tipo de jugador es alguien antes de jugar con él.'
  en: 'To see at a glance, without leaving Discord, what kind of player someone is before playing with them.'
rol:
  es: 'Diseño y desarrollo.'
  en: 'Design and development.'
descripcion:
  es: |
    Con el comando /valorant y el Riot ID del jugador (y, si se quiere, la región), el bot responde con una tarjeta: rango actual, mejor rango histórico y un resumen de sus últimas partidas competitivas con el KDA y el resultado, más un enlace a su perfil en tracker.gg.

    Los datos vienen de la API no oficial de HenrikDev; no se hace scraping de tracker.gg, solo se enlaza al perfil. Tiene una espera de 10 segundos por usuario para no saturar la API y se puede limitar a un solo canal. Incluye un pequeño servidor web para que el servicio de hosting compruebe que sigue activo.
  en: |
    With the /valorant command and the player's Riot ID (and optionally the region), the bot replies with a card: current rank, peak rank and a summary of their recent competitive matches with KDA and result, plus a link to their tracker.gg profile.

    The data comes from the unofficial HenrikDev API; tracker.gg is never scraped, only linked. There is a 10-second cooldown per user so the API is not flooded, and the command can be limited to a single channel. It includes a small web server so the hosting service can check that it is still running.
categoria: bot
fechaInicio: '2026-11'
fechaFin: '2026-11'
estado: completo
stack: ['Python', 'discord.py', 'aiohttp', 'HenrikDev API']
privado: false
imagenes: []
---
