---
titulo:
  es: 'RPA para compartir reportes de Power BI'
  en: 'RPA for sharing Power BI reports'
resumen:
  es: 'Prueba de concepto de un robot en Python y Playwright que recorre Power BI hasta la opción de conceder acceso a un reporte, sin llegar a concederlo.'
  en: 'A proof of concept for a Python and Playwright robot that walks through Power BI up to the option to grant access to a report, without actually granting it.'
proposito:
  es: 'Lo hice durante mi práctica en Banco Ripley para reemplazar una tarea manual: abrir un reporte de Power BI y darle acceso directo a un usuario.'
  en: 'I built it during my internship at Banco Ripley to replace a manual task: opening a Power BI report and giving a user direct access to it.'
rol:
  es: 'Diseño y desarrollo.'
  en: 'Design and development.'
descripcion:
  es: |
    El robot corre en el equipo local y a la vista: abre Edge o Chrome, entra al reporte indicado, abre el diálogo de compartir y escribe el correo del destinatario. Localiza el botón final de conceder acceso solo para informar qué acción se ejecutaría; nunca lo pulsa, porque esa parte quedó fuera de la prueba de concepto.

    Si aparece una verificación en dos pasos o un CAPTCHA, no intenta resolverla: se detiene y espera a que la persona la complete en la ventana del navegador. Guarda registros con los datos sensibles ocultos y una captura de pantalla cuando algo falla, y tiene pruebas de su configuración.

    También dejé documentados sus límites (depende de una interfaz que cambia) y los pasos para una versión productiva, entre ellos usar la API de Power BI en lugar de la interfaz web y mantener una aprobación humana antes de conceder cualquier acceso.
  en: |
    The robot runs locally and in plain view: it opens Edge or Chrome, goes to the given report, opens the share dialog and types the recipient's email. It finds the final grant-access button only to report which action would run; it never clicks it, because that part was left out of the proof of concept.

    If a two-step verification or a CAPTCHA appears, it does not try to solve it: it stops and waits for the person to complete it in the browser window. It writes logs with sensitive data masked, saves a screenshot when something fails, and has tests for its configuration.

    I also documented its limits (it depends on a user interface that changes) and the steps toward a production version, including using the Power BI API instead of the web interface and keeping a human approval before any access is granted.
categoria: automatizacion
fechaInicio: '2026-07'
fechaFin: '2026-09'
estado: completo
stack: ['Python', 'Playwright', 'pytest', 'Power BI']
privado: true
imagenes: []
---
