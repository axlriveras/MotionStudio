
# Dirección artística híbrida — Panem

**Fecha:** 6 de diciembre de 2026. **Estado:** activos reales integrados, render técnico aprobado, revisión artística pendiente. [Continuidad vigente](../../continuidad.md).

El propietario aprobó la voz George (Eleven v4, toma original) y la dirección artística híbrida. Se sustituye la dependencia de iconos y formas planas por un lenguaje de cine y ensayo editorial. El nuevo montaje local de revisión conserva la voz aprobada de 31.242438 s sin cambiar su velocidad; dura 32 s a 30 fps. La prueba local se exportó a 720×1280 con Pillow/FFmpeg porque el contenedor de revisión no tiene las dependencias de Remotion instaladas y no tiene acceso al registro npm. El objetivo de producción sigue siendo 1080×1920 en Remotion. No se generaron nuevas voces ni se utilizaron servicios de audio de pago.

## Lenguaje visual

- Fotografía/matte painting cinematográfico generado para el proyecto, sin fotogramas de las películas, símbolos oficiales ni rostros de actores.
- Arquitectura monumental de piedra, acero y telas rojas, escala humana, atmósfera, contraste entre capital y periferia industrial.
- Recortes editoriales, papel marfil, titulares condensados, anotaciones y líneas de flujo sobre fotografías.
- Movimiento: acercamientos suaves, capas de imagen independientes, cortes por contraste, revelado tipográfico. No es un render de geometría 3D; la profundidad es 2.5D y óptica simulada.
- Paleta: #111414, #8D1C1C, #E7DDC6, #BD9B65. Tipografía condensada en títulos; monoespaciada en anotaciones. La prueba usa Roboto Condensed y DejaVu Sans Mono disponibles en el entorno local; la composición Remotion usa familias de sistema y debe comprobarse visualmente en su entorno.
- La cartografía de los cuadros conceptuales no constituye geografía canónica. El diagrama de 12 distritos es una relación cualitativa, sin posiciones geográficas ni magnitudes cuantitativas. Evitar rótulos que sugieran que el arte es material oficial.

## Montaje preliminar

| Frames | Tiempo aprox. | Plano |
|---|---|---|
| 0–115 | 0–3.87 s | Capitolio: panorama cinematográfico y título |
| 116–177 | 3.87–5.93 s | Contraste de capital y distrito, recorte diagonal |
| 178–335 | 5.93–11.20 s | Recursos: imagen industrial y etiquetas editoriales |
| 336–494 | 11.20–16.50 s | Retratos de trabajadores y paradoja |
| 495–685 | 16.50–22.87 s | Diagrama animado de doce distritos |
| 686–959 | 22.87–32.00 s | Economía, instituciones e información |

Los tres cortes principales se conservan de la revisión de pausas. Las subdivisiones y los tiempos de entrada de palabras gráficas son decisiones de montaje preliminares, no alineación exacta de la voz. El alineador local corregido ([run 47704671070](https://github.com/axlriveras/Remotion/actions/runs/47704671070)) detectó 79 de 80 palabras y una discrepancia en «a». No se activaron subtítulos automáticos ni se inventaron marcas temporales. Revisar esa discrepancia antes de generar subtítulos finales. Falta música, efectos, mezcla y revisión continua de movimiento.

## Implementación en Remotion

El componente `src/brands/axl-rivera/projects/panem-sistema-de-poder/PanemHybridOpening.tsx` implementa seis secuencias editables; sus fondos fotográficos y rótulos son independientes. La composición activa ARPanemApertura está registrada a 1080×1920, 30 fps, 960 frames, con narración activada. El commit [40da30d](https://github.com/axlriveras/Remotion/commit/40da30d6045325b710975b7e122bc6d32d6e44c4) incorporó los nueve recursos reales al proyecto, incluidos siete JPG, manifiesto de procedencia y MP3. Ya no hace falta importar el ZIP para abrir una copia actualizada.

El [render real de Remotion](https://github.com/axlriveras/Remotion/actions/runs/47707233118) pasó la verificación de los nueve recursos por SHA-256, seis fotogramas de control, codificación de 960 frames y validación del MP4 vertical con audio. Artefacto `panem-review-real`, temporal. La [CI](https://github.com/axlriveras/Remotion/actions/runs/47707236890) aprobó 38/38 pruebas. Esto acredita el funcionamiento técnico, no la aprobación artística de Axl. No se ha confirmado todavía la reproducción en su Codespace. La narración sigue siendo la toma exacta aprobada y no tiene subtítulos definitivos ni diseño sonoro completo.

## Recursos de la prueba

`capitol.jpg` (imagen original 9:16), `capital-detail.jpg` (recorte), `workers.jpg` (recorte del collage), `industry.jpg`, `industrial-wide.jpg`, `district-collage.jpg` (recortes de dos cuadros originales), `paper.jpg` (textura procedural). Son recursos producidos específicamente para la prueba. Los recortes y composiciones no requieren reutilizar imágenes oficiales de la saga. Conservar el manifiesto de procedencia y huellas junto a los recursos.

No es necesario aprobar la estética de cada plano por separado; validar si el conjunto ya transmite la identidad que buscamos antes de producir el documental completo.

## Abrir la versión híbrida en Codespaces

1. Abrir o crear un Codespace en `feat/axl-rivera-panem`. Verificar la rama y el estado local; actualizar con `git pull --ff-only` solo si la copia está limpia.
2. Ejecutar `npm ci` si el entorno no instaló dependencias y `npm run panem:studio`. El comando verifica los nueve activos versionados y abre Studio en el puerto 3000. No descargar ni subir el ZIP.
3. En Ports, abrir el puerto 3000 como privado. Seleccionar Axl-Rivera > ARPanemApertura. El audio se reproduce desde la toma original de George, sin llamar a ElevenLabs.

Para verificar por separado: `npm run panem:check`. El importador `npm run panem:import -- /ruta/al/paquete.zip` queda únicamente como mecanismo de recuperación de los activos aprobados si hace falta; comprueba las huellas, no sobrescribe archivos distintos y no ejecuta el ZIP. No versionar `out/`, ZIP, material no aprobado ni credenciales. La rama sigue sin fusionar hasta revisión. Continuar desde [el punto de control](../../continuidad.md).

## Ajuste de sincronía y captions provisionales

El render real anterior fue comprobado en seis fotogramas. Se guardaron los tiempos detectados (79 palabras) y se crearon 16 frases según los límites del ASR y el guion aprobado. La única discrepancia de texto es la preposición «a» en «necesita a los distritos»: la frase conserva el guion, sin asignar a «a» una marca individual. Los captions pueden desactivarse mediante la prop captions=false; se muestran por defecto. El área de subtítulos está al pie, independiente de las escenas, con pies editoriales desplazados para reducir solapamientos. El ajuste de sincronía adelanta recursos al frame 178 y pregunta al 495, y usa los tiempos observados para entradas de rótulos. Aún falta revisión de escucha, legibilidad y zonas seguras con captions activos. No se modificó la voz ni se generó audio nuevo.

## Identificación de la saga en la apertura

A petición de Axl, se incorpora un rótulo tipográfico original «LOS JUEGOS DEL HAMBRE» en el primer plano, con el Capitolio como fondo, letras marfil, línea latón y acento rojo. La saga es reconocible antes de presentar «PANEM / El sistema de poder». El título de la saga entra desde el frame 0 y permanece plenamente visible entre los frames 9 y 48; se desvanece hasta el 62 mientras aparece el título del ensayo entre 54 y 70. La apertura conserva sus 116 frames iniciales y la duración de 960 frames (32 s); voz, subtítulos provisionales y resto de cortes se mantienen. Se optó por tipografía editorial propia, no por una copia del logotipo oficial, para preservar la identidad del ensayo. Validar legibilidad y convivencia con los subtítulos en frames 30, 56 y 90. No se generó audio ni se incorporaron recursos externos. Pendiente revisión del nuevo render.

## Emblema del sinsajo al inicio

Por solicitud explícita de Axl, el primer plano incluye la ilustración del sinsajo publicada por Pratt Institute (Tim O’Brien, 12 de abril de 2012), descrita como base del cartel y broche de la película de Lionsgate de 2012. Fuente: https://www.pratt.edu/news/the_hunger_games_logo_designed_by_pratt_institute_undergraduate_communicati/. Archivo original JPEG en `public/brands/axl-rivera/projects/panem-sistema-de-poder/references/mockingjay-2012.jpg` (SHA-256 `05ea9b8b6694487f3d15b2e7d8cdd8c83b47f3ea23a16515be96b712021a9258`); procedencia separada en `references/provenance.json`. Se usa el recurso original, no un símbolo recreado con IA. No es el wordmark oficial en inglés. La ilustración aparece sobre el Capitolio, por encima del título en español; conserva su geometría, con fondo oscuro atenuado mediante mezcla screen, movimiento y fundido sincronizados con el rótulo. La entrada «PANEM / El sistema de poder», los 960 frames, las imágenes originales y el MP3 no se alteran. El paquete de nueve recursos original se mantiene intacto; la referencia adicional se versiona y se comprueba con una prueba de hash propia. No se requiere descargar nada desde Studio. Revisión artística y derechos del material de terceros pendientes antes de publicar; no se presume licencia comercial ni asociación con Lionsgate. No se usó Codex ni se consumieron créditos de ElevenLabs.

## Capítulo Origen

La [revisión técnica del render con emblema](https://github.com/axlriveras/Remotion/actions/runs/47709080974) y los ocho fotogramas descargados confirmaron la composición real. El solapamiento del fundido se corrigió a una transición secuencial, pendiente de verificar. El siguiente bloque se desarrolla como [capítulo Origen](panem-capitulo-origen.md), con seis planos de preproducción sin voz y recursos actuales provisionales. Se preserva la identidad híbrida.

## Ampliación de la dirección visual aprobada por Axl — 6 diciembre 2026

El propietario aprobó incorporar personajes y elementos reconocibles de las películas además de las placas originales: Katniss Everdeen para desigualdad y teselas; Snow para concentración del poder y propaganda; Caesar Flickerman para el espectáculo mediático; Haymitch para el patrocinio; agentes de la paz para control territorial; emblemas de distritos cuando sean pertinentes a su economía, y el sinsajo como motivo de identificación. Usar estas referencias con propósito analítico, no como decoración repetitiva. Priorizar fuentes originales o promocionales verificables y autorizaciones/licencias cuando sean necesarias; registrar fuente, obra, titular, uso previsto, estado de derechos y hash de cada archivo incorporado. La aprobación creativa de Axl no equivale a licencia de terceros. No presentar imágenes generadas como fotogramas auténticos ni sustituir la identidad del ensayo. El sinsajo de la apertura ya está incorporado; las demás referencias son **pendientes de investigación, obtención e integración**, no activos existentes. No publicar hasta resolver derechos.

ElevenLabs: el preflight de lectura obtuvo 401 para modelos, 200 para la voz y 401 para suscripción. Axl debe editar la clave existente con acceso de lectura a Models y User, manteniendo Text to Speech, Voices Read e History Read. Conservar las restricciones y verificar que no haya facturación por excedentes; no compartir el secreto, no regenerar ni rotar la clave salvo necesidad. Tras su confirmación, ejecutar de nuevo solo el preflight y comprobar los límites ya documentados antes de cualquier síntesis. No se efectuaron llamadas nuevas de síntesis ni se incorporaron otros recursos en esta actualización.

## Revisión V6: fotografía sobria

La nueva indicación del propietario prevalece sobre el estilo monumental inicial. Consultar [revisión fotográfica](panem-revision-fotografica.md) para criterios, diagnóstico y sustituciones. No recurrir al collage ni a escenas saturadas por defecto; priorizar acciones humanas y objetos aislados, variar encuadres y evitar repetir fondos entre bloques narrativos.
