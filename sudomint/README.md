# Sudomint — primera fase de desarrollo

Módulo independiente, sin dependencias externas. No modifica Heartmint ni la rama principal.
- engine.js: motor procedural con búsqueda de solución única, generación determinista y evaluación lógica. Clásico, 4×4, 6×6, diagonal, irregular y 16×16.
- worker.js: generación fuera del hilo de interfaz.
- index.html: primera interfaz móvil individual con Aventura, Sin tiempo, Contrarreloj y Sudoku diario, guardado local, notas, deshacer/rehacer, pistas básicas, tres paletas y sonidos sintetizados.
- test.js: pruebas reproducibles con Node: `node sudomint/test.js`.

Para probar la interfaz como módulo web durante el desarrollo: servir la carpeta sudomint por HTTP local. No es una versión de PC ni una APK.

Estado: se verificaron 83 tableros mediante las mismas comprobaciones del test; 54 alcanzaron el rango lógico solicitado. La interfaz todavía no se ha probado en Android. El generador informa el rango real cuando no alcanza el objetivo; no implementa todavía rangos expertos ni Killer Sudoku.

Integración pendiente: abrir el ZIP Android vigente, localizar la navegación Heartmint y cambiar su entrada a Juegos (portadas con solo los nombres), integrar el módulo con el ciclo de vida, fuentes pixeladas, audio existente y persistencia de ISMAMINT. No cambiar los datos de Heartmint. Añadir Killer, técnicas avanzadas, tutoriales, temas y recompensas desbloqueables, pistas progresivas, historial diario, estadísticas completas y sincronización con la infraestructura existente. Sin apartado específico de accesibilidad ni funciones multijugador. No publicar APK ni fusionar hasta probar la integración.
