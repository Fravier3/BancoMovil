# Estado

- Última actualización: 2026-12-14, Bruno.
- Objetivo: herramientas de diagnóstico del navegador en el móvil, utilizables sin cuenta.
- Stack: JavaScript modular, CSS, Vite, Service Worker, Node 24 y GitHub Pages.
- Hecho: pantalla/teclado, mesa táctil, red/caché, localStorage/IndexedDB, bitácora y JSON. v1.0.0 publicada en https://fravier3.github.io/BancoMovil/ con [CI correcto](https://github.com/Fravier3/BancoMovil/actions/runs/49193248970).
- Hecho: v1.0.1 publicada sin portada. Pantalla y teclado abre primero, con las medidas de la página.
- Hecho: v1.0.2 publicada y verificada ([Pages](https://github.com/Fravier3/BancoMovil/actions/runs/49266907246)). La copia nueva se activa después de preparar todos sus archivos y se usa en la próxima recarga; no interrumpe la prueba abierta. Reproduje la portada antigua persistente con dos pestañas y verifiqué que se actualiza sin perder preferencias ni bitácora, también offline.
- En progreso: ningún cambio en curso.
- Siguiente paso: comprobar márgenes, teclado y cierre/reapertura offline desde un iPhone físico.
- Pendientes: no se ha probado físicamente un teléfono.
- Decisiones tomadas: tráfico de prueba solo al mismo origen; evitar llamadas a terceros; almacenar únicamente tipo y fecha de los eventos de bitácora.
- Problemas conocidos: las medidas dependen de lo que exponga el navegador; no diagnostican daño físico.
- Cómo probar: `npm ci`, `npm test`, `npm run build`, `npm run preview`. En Chromium pasó sin desborde en móvil y escritorio, con dos dedos simulados, descarga sin incluir texto tecleado, reapertura offline y transición local de versión con preferencias y bitácora preservadas.
