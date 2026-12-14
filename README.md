# Banco Móvil

Laboratorio web local para diagnosticar las apps instaladas en teléfono, tableta o navegador.

- Pantalla, márgenes seguros e impacto del teclado, con simulación etiquetada.
- Mesa de tacto, prueba de red al mismo sitio, copia offline y persistencia local.
- Bitácora de visibilidad y exportación JSON sin conservar lo que teclees en la prueba.
- Sin cuentas, seguimiento, rastreo de otros sitios ni solicitudes de permisos.

[Abre Banco Móvil](https://fravier3.github.io/BancoMovil/). Para comprobar la instalación en iPhone: abre en Safari, comparte y añade a Inicio. Primero abre con conexión y espera que la copia se active. Luego prueba reabrir desde Inicio en modo avión. El estado de la copia no garantiza que el sistema no la borre después.

## Desarrollo

Node 24. `npm ci && npm test && npm run build`. Usar `npm run preview` para probar la compilación, no `npm run dev` para probar el servicio offline. Actions publica solo `dist`. Para cada lanzamiento, subir la versión de package.json y package-lock.json antes de compilar; los assets y la caché llevan versión. La próxima apertura usa la última copia preparada. Si ya estás haciendo una prueba, la app no recarga sola; puedes actualizar desde Sesión al terminar. Los datos del navegador son observaciones, no certificación del hardware.
