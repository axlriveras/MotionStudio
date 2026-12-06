
# Dirección artística híbrida — Panem

**Fecha:** 6 de diciembre de 2026. **Estado:** prueba de estilo para aprobación visual, no corte definitivo.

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
| 116–219 | 3.87–7.33 s | Contraste de capital y distrito, recorte diagonal |
| 220–335 | 7.33–11.20 s | Recursos: imagen industrial y etiquetas editoriales |
| 336–504 | 11.20–16.83 s | Retratos de trabajadores y paradoja |
| 505–685 | 16.83–22.87 s | Diagrama animado de doce distritos |
| 686–959 | 22.87–32.00 s | Economía, instituciones e información |

Los tres cortes principales se conservan de la revisión de pausas. Las subdivisiones y los tiempos de entrada de palabras gráficas son decisiones de montaje preliminares, no alineación exacta de la voz. El alineador local corregido ([run 47704671070](https://github.com/axlriveras/Remotion/actions/runs/47704671070)) detectó 79 de 80 palabras y una discrepancia en «a». No se activaron subtítulos automáticos ni se inventaron marcas temporales. Revisar esa discrepancia antes de generar subtítulos finales. Falta música, efectos, mezcla y revisión continua de movimiento.

## Implementación en Remotion

El componente `src/brands/axl-rivera/projects/panem-sistema-de-poder/PanemHybridOpening.tsx` replica el planteamiento de la prueba en seis secuencias editables. Sus fondos fotográficos y rótulos son independientes. Los binarios generados localmente no se pudieron transferir mediante el conector GitHub, que solo permite escrituras de texto en esta operación. Se entregó un ZIP de recursos con rutas relativas a la raíz del repo; extraerlo sobre la copia de la rama de producción. Los siete JPG se ubican en `public/brands/axl-rivera/projects/panem-sistema-de-poder/artwork/` y el MP3 aprobado en la carpeta del proyecto. No compartir secretos ni versionar el MP4 de revisión.

La composición ARPanemApertura ahora registra PanemHybridOpening como única apertura activa a 1080×1920, 30 fps, 960 frames y narración activada. Si faltan recursos, Studio muestra una instrucción de importación y el render se bloquea; no se vuelve a mostrar la versión plana. El comando de importación verifica el contenido por SHA-256. El workflow temporal distingue fotogramas técnicos con imágenes neutras de una revisión real con los nueve archivos. Solo después de importar y versionar los recursos reales se podrá ejecutar ese render completo en CI. No afirmar revisión visual del nuevo componente hasta inspeccionar sus resultados.

## Recursos de la prueba

`capitol.jpg` (imagen original 9:16), `capital-detail.jpg` (recorte), `workers.jpg` (recorte del collage), `industry.jpg`, `industrial-wide.jpg`, `district-collage.jpg` (recortes de dos cuadros originales), `paper.jpg` (textura procedural). Son recursos producidos específicamente para la prueba. Los recortes y composiciones no requieren reutilizar imágenes oficiales de la saga. Conservar el manifiesto de procedencia y huellas junto a los recursos.

No es necesario aprobar la estética de cada plano por separado; validar si el conjunto ya transmite la identidad que buscamos antes de producir el documental completo.

## Abrir la versión híbrida en Codespaces

1. Abrir o crear un Codespace en `feat/axl-rivera-panem`; actualizar con `git pull --ff-only` si la copia está limpia. No cambiar de rama con trabajo sin confirmar.
2. Descargar el paquete `Panem-recursos-direccion-hibrida.zip` entregado en la conversación. Subirlo sin descomprimir a la raíz del repositorio usando Explorer > Upload. No subirlo a public ni añadirlo al historial Git; está ignorado.
3. Ejecutar `npm ci` si el entorno no instaló dependencias. Ejecutar `npm run panem:studio`. El comando verifica los nueve archivos, importa solo las rutas previstas y abre Studio en el puerto 3000. Si falta `unzip`, instalarlo mediante el gestor del sistema de Codespaces.
4. En Ports, abrir el puerto 3000 como privado en el navegador. Seleccionar Axl-Rivera > ARPanemApertura. El audio se reproduce desde la toma original de George; no se llama a ElevenLabs. El video todavía no tiene subtítulos definitivos ni música.

Para importar sin abrir Studio: `npm run panem:import -- /ruta/al/paquete.zip`. Para verificar: `npm run panem:check`. El archivo de voz rechazado no se sustituye silenciosamente; si se encuentra un archivo con huella diferente, moverlo a una copia de respaldo y repetir. El paquete real fue comprobado en un directorio temporal, incluidos sus nueve archivos y una segunda importación idempotente. Los ZIP no se ejecutan como código; solo se extraen los archivos permitidos con las huellas esperadas.

Para persistir los recursos entre Codespaces, revisar los cambios de `public/brands/axl-rivera/projects/panem-sistema-de-poder/`, añadir solo las siete imágenes, el manifiesto y el MP3 aprobado a Git en la rama de producción y confirmar/push. No versionar `out/`, el ZIP, material no aprobado ni credenciales. Si se conserva solo en un Codespace, respaldar los activos antes de borrarlo. La rama de producción permanece sin fusionar hasta la revisión.
