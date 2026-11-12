# Café Casa Jiménez — La tradición tiene un aroma

## Estado del proyecto

Producción de **25 segundos, 30 fps**, con cinco escenas:

| Tiempo | Escena | Plano |
| --- | --- | --- |
| 00:00–00:04 | El aroma | Macrofotografía de granos |
| 00:04–00:09 | La tradición | Detalle del cierre del empaque |
| 00:09–00:14 | La identidad | Primer plano de la impresión original |
| 00:14–00:21 | El protagonista | Bolsa original de 500 g |
| 00:21–00:25 | Cierre | Producto y mensaje final |

La **fotografía real del empaque de 500 g** se utilizó para crear las imágenes de producción del MP4 entregado en la conversación. Las composiciones del repositorio tienen un **modo ilustrativo** que funciona sin archivos binarios; ese modo no pretende reproducir exactamente el empaque original.

## Para reproducir el corte fotográfico en Remotion Studio

Copia los archivos del paquete de producción a estas rutas **del repositorio**:

- public/images/casa-jimenez/01-aroma.jpg ... 05-cierre-marca.jpg
- public/images/casa-jimenez/v01-aroma.jpg ... v05-cierre-marca.jpg
- public/audio/casa-jimenez/banda-original.mp3

El paquete de producción se entrega al usuario en la conversación con las imágenes de origen y música original. No contiene material de otras marcas.

Abre una composición y edita sus propiedades: asigna **usePhotographs = true**, **assetFolder = images/casa-jimenez** y **musicSrc = audio/casa-jimenez/banda-original.mp3**. También puedes utilizar el ejemplo examples/casa-jimenez.props.json:

\`\`\`bash
npx remotion render src/index.ts CasaJimenezHorizontal out/cafe-horizontal.mp4 --props=examples/casa-jimenez.props.json
npx remotion render src/index.ts CasaJimenezVertical out/cafe-vertical.mp4 --props=examples/casa-jimenez.props.json
\`\`\`

**No actives usePhotographs hasta copiar los recursos.** La versión ilustrativa funciona por defecto y permite editar el timing sin fotos; la versión fotográfica necesita los JPG y el MP3 anteriores.

## Locución sugerida, todavía no grabada

**Voz:** masculina madura, pausada, cálida.

- 0–4 s: «Hay aromas que permanecen».
- 4–9 s: «Historias que se transmiten de generación en generación».
- 9–14 s: «Y tradiciones que se disfrutan en cada taza».
- 14–21 s: pausa / crescendo musical.
- 21–25 s: «Café Casa Jiménez. Tradición Familiar».

La banda sonora instrumental es original y la primera entrega no incluye una voz artificial. Cuando exista una grabación aprobada, colócala en public/audio/casa-jimenez/ y añade otra pista Audio con su inicio exacto, reduciendo el volumen de la música para la mezcla.

## Fidelidad del empaque

El producto debe preservar exactamente la bolsa central de 500 gramos de la foto del cliente, su material, cierre, proporciones, tipografía y marcas. Las ilustraciones de respaldo en Remotion son sólo una vista de trabajo, **no se deben usar como fotografía oficial del producto**.

## Archivos finales

Los MP4 de entrega del primer corte se han producido en 1920×1080 y 1080×1920, H.264, 30 fps. El render maestro se realizó a partir de las fotografías y banda sonora del paquete de producción. La composición de Remotion registra estructura y timings para posteriores ediciones; el ajuste visual de esa implementación debe validarse con las fotografías cargadas antes de publicar un render desde Studio.

## Versión 2 — movimiento cinematográfico

Las composiciones `CasaJimenezHorizontal` y `CasaJimenezVertical` ahora incluyen un ajuste de `motionIntensity` (predeterminado: 1). Los cinco planos reciben movimientos de cámara diferentes: travellings, micro-panorámicas, zoom de revelación y acercamiento final. Hay un solapamiento de 23 fotogramas con fundidos progresivos, entrada tipográfica por líneas, reflejo lateral tenue y un fundido musical al principio y al final.

- `motionIntensity: 0` elimina el movimiento de cámara.
- `motionIntensity: 1` es la versión cinematográfica recomendada.
- `motionIntensity: 1.2` intensifica el movimiento con precaución (revisa los bordes del encuadre).
- El video conserva los **25 segundos, 30 fps y 5 escenas**, y **no deforma ni redibuja** las fotografías originales.
- El material sigue siendo una sucesión de fotografías en movimiento, no video capturado con cámara ni una reconstrucción tridimensional. Para rotaciones reales de la bolsa o acciones físicas continuas, se necesitarían clips originales o material animado adicional.

En tu Codespace, trae el commit más reciente con `git pull --ff-only` (después de confirmar que tus cambios locales estén guardados) y recarga Remotion Studio.

## Versión 3 — primera toma con video real

La apertura puede usar metraje de granos reales cayendo en cámara lenta, en lugar de una fotografía animada.

- Archivo fuente recortado: `public/videos/casa-jimenez/01-aroma.mp4`.
- Clip de **4,5 segundos**, 1920 × 1080, H.264, 30 fps; la escena se solapa con la segunda toma antes de acabar.
- Control editable en Studio: `useVideoOpening`. Actívalo **después** de comprobar que el clip está disponible localmente. `aromaVideoSrc` señala la ruta del MP4, relativa a `public/`.
- El fondo sigue siendo video auténtico; Remotion añade el texto, gradiente de legibilidad y música como capas editables.
- La versión vertical reencuadra el mismo video horizontal; conviene revisar ese recorte.

**Fuente de metraje:** [Evgenij Mikhailov, «Coffee Beans Falling in Dark Ambience», Pexels](https://www.pexels.com/video/coffee-beans-falling-in-dark-ambience-32896425/). Descargado desde Pexels, licencia gratuita de Pexels para uso comercial; mantener procedencia documentada. No presenta ninguna bolsa de producto, por lo que la fidelidad del empaque se mantiene intacta. El material recortado es un recurso fuente, no un video final de campaña.

El flujo `.github/workflows/cafe-footage.yml` descarga el original, lo convierte en un clip corto y guarda solamente este recurso de edición en `public/videos/casa-jimenez/`. No almacenar los originales de 4K ni archivos de exportación final en Git.
