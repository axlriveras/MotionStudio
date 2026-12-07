# Panem V7 — diseño de movimiento cinematográfico

Revisión independiente de V6. Conserva la composición anterior, la línea de tiempo de 15308 frames a 30 FPS, los audios y la apertura aprobada. Sin síntesis de voz ni créditos nuevos. V7 no es candidato a publicación.

- Dieciocho secuencias nativas rediseñadas: papeletas como objetos individuales de papel, libro de registro de edades, urna conceptual de recursos (sin cantidades inventadas), archivo tipográfico físico, esquema de 13 distritos, 24 siluetas simbólicas y pantallas CRT ilustradas.
- Diversidad visual: papel envejecido, fondo oscuro, rojo institucional; composición vertical con jerarquías amplias y figuras diseñadas en SVG. Las ilustraciones son originales y conceptuales, no fotografías ni fotogramas de las películas.
- Se conserva la cronología de 4 / 20 / 5 papeletas y la advertencia sobre probabilidades. No se usa material de terceros en el render de CI.
- Render de muestra de teselas, fotogramas y reporte de faltantes; requiere revisión visual y auditiva.
- Las 28 fotografías del storyboard continúan pendientes. No se considera resuelto el problema fotográfico mediante estos gráficos. La paleta y símbolos son decisiones editoriales propias, no reproducciones de la iconografía canónica. No se modifica main ni se reemplaza un corte aprobado.

## Revisión fotográfica 01

La placa `fragmentacion/cerca` fue generada como una imagen independiente (no es fotograma de película). La huella y procedencia están en `v7-photo-import.json`; el archivo de alta resolución queda en el paquete local `Panem-V7-placas-fotograficas-01.zip`, no en Git. Se descartaron dos resultados de collage: no se incorporan ni se consideran placas. Importar con `npm run panem:v7:import -- /ruta/Panem-V7-placas-fotograficas-01.zip`; no sobreescribe imágenes distintas. En V7 los activos disponibles se muestran a pantalla completa, con identificación pequeña de recreación y subtítulos existentes. Si faltan, se mantiene la indicación de placa pendiente. La prueba fotográfica local FFmpeg reutiliza el tramo autorizado de voz original y sus cues; es una prueba de estilo y no el render nativo de Remotion. 27 fotografías todavía por producir/recuperar más la importación de la placa local; no hay publicación.

## Revisión fotográfica 02

Se incorpora una segunda placa local, `economia/carbon` (minero de espaldas en un túnel de carbón). El paquete 02 contiene las dos placas anteriores y nueva, con hashes exactos en v7-photo-import.json; reemplaza al paquete 01 para importación. Los 26 restantes siguen pendientes. No se versionan las imágenes binarias porque esta sesión no tiene acceso de red local a GitHub. Los resultados de collage se descartaron. El tratamiento V7 muestra placas a pantalla completa con identificador de recreación.

Las cinco referencias promocionales existentes pueden verse en intervalos específicos si y solo si se solicita `localReferences:true` junto con `preview:true,native:true,cinematic:true`. El inserto de Katniss termina antes de la primera cifra de papeletas. Se identifica cada fuente y se conserva la voz. La resolución de los carteles es limitada. No se consideran nuevas fotografías, ni se incluyen en el render de CI ni se otorgan derechos de publicación. El vídeo local de muestra es una selección discontinua de planos y un inserto de personaje, no un corte final ni una renderización nativa del nuevo código.
