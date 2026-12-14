# Estado

- Última actualización: 2026-12-14, Bruno.
- Objetivo: herramientas de diagnóstico del navegador en el móvil, utilizables sin cuenta.
- Stack: JavaScript modular, CSS, Vite, Service Worker, Node 24 y GitHub Pages.
- Hecho: pantalla/teclado, mesa táctil, red/caché, localStorage/IndexedDB, bitácora y JSON.
- En progreso: verificar publicación inicial.
- Siguiente paso: comprobar márgenes, teclado y cierre/reapertura offline desde un iPhone físico.
- Pendientes: no se ha probado físicamente un teléfono.
- Decisiones tomadas: tráfico de prueba solo al mismo origen; evitar llamadas a terceros y almacenar únicamente el tipo y la fecha de los eventos.
- Problemas conocidos: las medidas dependen de lo que exponga el navegador; no diagnostican daño físico.
- Cómo probar: npm ci, npm test, npm run build, npm run preview.
