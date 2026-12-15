# Guía operativa: primera producción audiovisual

## 1. Estado previo y requisitos

- El framework y la integración manual de ElevenLabs para voz están en main. Para transcribir grabaciones, priorizar el complemento oficial de ElevenLabs conectado a ChatGPT, como en la producción de Emilio; importar una sola vez las palabras y tiempos revisados. No hay servidor adicional ni secreto por video. Los pasos 2 y 3 de esta guía son opcionales, solo para la vía de narración manual por Actions.
- El propietario confirmó la suscripción Creator y haber guardado `ELEVENLABS_API_KEY` en GitHub Secrets. No se ha leído la clave ni validado en la API real.
- No se necesita una voz global. Se selecciona un Voice ID autorizado por producción.
- No se ha iniciado ninguna llamada de pago ni producción de muestra.
- Usar Node 22, ejecutar `npm ci`, `npm run doctor`, `npm test` y `npm run typecheck` en el entorno donde se desarrollará el video.

## 2. Validar ElevenLabs sin generar voz

1. Abrir [ElevenLabs - Audio y voces](https://github.com/axlriveras/Remotion/actions/workflows/elevenlabs.yml).
2. Pulsar Run workflow y seleccionar main. Dejar operation=list, allow_paid=false, text y voice_id vacíos. search es opcional.
3. Ejecutar. Revisar que la consulta termine con éxito y descargar elevenlabs-list, que contiene voices.json con nombres, identificadores y etiquetas disponibles.
4. Confirmar la voz en la biblioteca de ElevenLabs y su autorización/licencia para la producción. No se seleccionará automáticamente una voz sin decisión editorial.

Este modo consulta el catálogo de voces accesible con la clave; no sintetiza audio. Si no aparece una voz deseada, agregarla según las reglas de la biblioteca y repetir la consulta. Si falla, comprobar el secreto y permisos en los paneles del propietario; el agente no puede leer los secretos desde GitHub.

## 3. Prueba de narración real

En el mismo workflow: operation=voice, voice_id=identificador seleccionado, text=una frase breve de unos 100 caracteres, allow_paid=true únicamente después de autorizar el consumo y el envío del texto. El modelo es eleven_multilingual_v2. Límite de 5000 caracteres por ejecución. El límite de la API Key y el saldo de la cuenta son controles externos independientes del límite de texto. No afirmar una cantidad exacta de créditos sin consultar el consumo real.

Descargar elevenlabs-voice desde la ejecución terminada: narration.mp3, words.json y metadata.json. Los artefactos duran tres días. Escuchar pronunciación, naturalidad, ritmo y calidad. Inspeccionar duración real con FFprobe, comprobar que las marcas por palabra correspondan al audio y revisar créditos en ElevenLabs. No reintentar automáticamente si hubo un error: podría haberse producido un cargo. No usar textos confidenciales en inputs de Actions, pues pueden conservarse como metadatos de ejecución.

Si falla:
- Ausencia de secreto: revisar nombre y que sea un repository secret de Actions.
- HTTP 401/403: revisar validez de la clave, permisos de lectura de voces y de TTS, voz accesible y restricciones de la cuenta.
- HTTP 429: revisar límites de peticiones o créditos en el panel; no reintentar automáticamente.
- Error de alineación o audio: conservar diagnóstico no sensible, revisar respuesta/proveedor y decidir antes de regenerar.

## 4. Producir un video real

Definir marca, tema, público, duración, plataforma, gancho y objetivo. Investigar hechos y guardar sus fuentes y derechos en `docs/brands/<marca>/<proyecto>.md`. Preparar guion y storyboard con propósito, composición, movimiento, texto, duración, referencia artística, recursos y sonido de cada escena. Para comprobar calidad, se recomienda una prueba de 30–45 s, salvo que el propietario indique otra duración.

Crear una rama `production/<marca>/<proyecto>` desde main actualizado. Crear el código en `src/brands/<marca>/projects/<proyecto>/` y los activos en `public/brands/<marca>/projects/<proyecto>/`. Usar un tema diseñado para la marca; no inventar sus logos, identidades o música. Las ilustraciones propias, los diagramas y los clips externos pueden combinarse con los once tipos de escenas y componentes personalizados. Los mapas necesitan geometrías reales.

Tras aprobar la voz, mover el MP3 y su JSON de palabras al proyecto. Inspeccionar audio y recursos, decidir los cortes y traducir tiempos de fuente a tiempos del montaje. Preparar un manifiesto conforme a `src/shared/editorial/schema.ts`. Ejecutar:

```bash
npm run media:probe -- public/brands/<marca>/projects/<proyecto>/narration.mp3
npm run project:validate -- src/brands/<marca>/projects/<proyecto>/manifest.json
npm run project:plan -- src/brands/<marca>/projects/<proyecto>/manifest.json
```

Sustituir los marcadores por las rutas reales. Registrar la composición en `register.tsx` de la carpeta del proyecto, con exportación por defecto y un ID globalmente único; confirmar y subir la rama. El Studio abierto desde main agrupa automáticamente las producciones activas. Elegir el perfil vertical 1080x1920 a 30 FPS cuando se solicite un reel vertical; otros formatos son posibles. Los tiempos de escena y pista están en frames; las palabras en ms. Restar los solapamientos para el total.

## 5. Revisión y entrega

```bash
npm run dev
npm run compositions
npm run still -- <ID> out/<marca>/<proyecto>/frame.png --frame=30
npm run render:social -- <ID> out/<marca>/<proyecto>/video.mp4
npm run media:verify -- out/<marca>/<proyecto>/video.mp4 vertical --require-audio
```

Ajustar el frame, formato y exigencia de audio al proyecto. Antes del render largo, comprobar una secuencia corta y fotogramas representativos. Revisar diseño, continuidad, ritmo, calidad de ilustraciones, legibilidad, safe zones, datos, subtítulos, mezcla, pronunciación, derechos y licencia de Remotion para el uso correspondiente. Escuchar y visualizar la exportación completa; FFprobe no detecta problemas editoriales ni mide automáticamente LUFS/clipping.

Los renders finales se guardan en out/, no se versionan. Registrar decisiones, fuentes, voz utilizada, tiempos, revisiones y créditos efectivamente consumidos en el documento del proyecto sin incluir credenciales. El primer resultado real es el criterio artístico; una prueba técnica aprobada no demuestra equivalencia con el video de referencia.

Consultar [Studio de producciones activas](active-studio.md) para abrir, refrescar y cerrar la producción tras la entrega autorizada.
