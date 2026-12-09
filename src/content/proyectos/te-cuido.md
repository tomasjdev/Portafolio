---
titulo:
  es: 'Te Cuido'
  en: 'Te Cuido'
resumen:
  es: 'Plataforma para monitorear en tiempo real a adultos mayores con un smartwatch con GPS, que avisa a su familia cuando salen de sus zonas seguras.'
  en: 'A platform for real-time monitoring of older adults through a GPS smartwatch, which alerts their family when they leave their safe zones.'
proposito:
  es: 'Que familiares y cuidadores sepan dónde está la persona a su cargo y reciban un aviso si sale de un lugar seguro. Nació como mi proyecto de título en la Universidad Andrés Bello y hoy lo sigo mejorando.'
  en: 'To let relatives and caregivers know where the person in their care is, and get an alert if they leave a safe place. It started as my capstone project at Universidad Andrés Bello and I keep improving it today.'
rol:
  es: 'Autor y desarrollador: panel web, backend, app móvil y app del reloj.'
  en: 'Author and developer: web panel, backend, mobile app and watch app.'
descripcion:
  es: |
    Empezó como Familia Segura, mi proyecto de título (agosto a diciembre de 2025): una aplicación web vinculada a un smartwatch con GPS que mostraba la ubicación de la persona y gestionaba sus contactos de emergencia. La probé con personas reales para comprobar que funcionaba. Hoy la estoy rehaciendo y ampliando con el nombre Te Cuido.

    El reloj (Wear OS, Galaxy Watch 7) se vincula a un paciente con un código de 6 dígitos y envía su ubicación cada 90 segundos. Si se queda sin conexión, guarda los reportes y los manda cuando vuelve la red. El backend, en Supabase, evalúa si la persona está dentro de alguna de sus zonas seguras, que se dibujan en el mapa, y conserva el historial de ubicaciones por 10 días.

    Cuando sale de todas sus zonas, se crea una alerta y se avisa por correo a los contactos de emergencia; si nadie la confirma en 10 minutos, el panel indica al operador que debe llamar. Se puede activar una salida planificada para que no se alerte durante un paseo o una visita al médico.

    Tiene tres partes: un panel web de administración para el personal, con verificación en dos pasos; una app móvil para el cuidador (Flutter, Android), con la ubicación, avisos push, zonas, ficha médica y contactos de emergencia; y la app del reloj, nativa en Kotlin.
  en: |
    It started as Familia Segura, my capstone project (August to December 2025): a web application linked to a GPS smartwatch that showed the person's location and managed their emergency contacts. I tested it with real people to check that it worked. I am now rebuilding and expanding it under the name Te Cuido.

    The watch (Wear OS, Galaxy Watch 7) is linked to a patient with a 6-digit code and sends its location every 90 seconds. If it loses its connection, it queues the reports and sends them once it is back online. The Supabase backend checks whether the person is inside any of their safe zones, which are drawn on the map, and keeps the location history for 10 days.

    When the person leaves all of their zones, an alert is created and the emergency contacts are notified by email; if nobody confirms it within 10 minutes, the panel tells the operator to call. A planned outing can be turned on so that no alert fires during a walk or a doctor's visit.

    It has three parts: a web admin panel for staff, with two-step verification; a mobile app for the caregiver (Flutter, Android) with the location, push notifications, zones, medical record and emergency contacts; and the watch app, written natively in Kotlin.
categoria: universidad
fechaInicio: '2025-08'
estado: en-desarrollo
stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Flutter', 'Kotlin', 'Wear OS', 'Jetpack Compose']
privado: true
destacado: true
imagenes: []
---
