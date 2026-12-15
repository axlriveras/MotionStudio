# Framework audiovisual editorial

Biblioteca reutilizable en `src/shared/editorial/`, independiente de cualquier marca. No registra composiciones ni contiene una producción de ejemplo. Se diseñó para explainer videos, documentales breves, publicidad e infografías con dirección editorial.

## Arquitectura

- `schema.ts`: contrato Zod para manifiestos JSON versionados, escenas, pistas, subtítulos, recursos y créditos. Tiempo de escenas y audio en frames; tiempos de palabras en milisegundos relativos al video final.
- `themes.ts`: puntos de partida neutros (editorial oscuro, editorial claro y minimalista). No sustituyen la identidad aprobada de ninguna marca.
- `motion.tsx`: revelado, textura/grilla/viñeta, ruido determinista, partículas y trazados SVG animados.
- `typography.tsx`: tipografía cinética, énfasis, resaltado, subrayado, tachado y captions palabra a palabra.
- `graphics.tsx`: contador, barras, líneas, indicador, diagramas conectados con ocho iconos técnicos, cronología y mapas SVG. El mapa requiere trazados geográficos reales proporcionados por el proyecto; no inventa fronteras.
- `EditorialVideo.tsx`: 11 tipos de escenas (title, stat, bars, line, gauge, diagram, timeline, map, image, video, lottie), solapamiento de transición, cambios de tema, composición de audio y captions.
- `audio.tsx`: pistas de narración, música y SFX, volumen, recorte, fundidos y ducking basado en intervalos de voz (no detector acústico ni masterización LUFS).
- `LottieAsset.tsx`: animaciones JSON locales. Verificar expresiones y compatibilidad visual por proyecto.

Se incluyen Shapes, Paths, Noise, Lottie, lottie-web, Lucide y Zod con lockfile; los gráficos base usan SVG nativo para mantener control de composición y no necesitan D3.js. Se puede programar una escena específica en React sin usar el manifiesto.

## Proceso creativo y automatización

1. **Investigación:** establecer objetivo, público, hechos verificables, fuentes, derechos y propuesta narrativa. Guardar referencias en documentación del proyecto.
2. **Guion:** estructurar gancho, contexto, desarrollo y cierre; redactar narración por secuencias. No inventar hechos.
3. **Voz:** utilizar locución propia/licenciada, o generar TTS con autorización de costes y una voz autorizada. Inspeccionar duración y palabras antes del storyboard definitivo.
4. **Storyboard:** asignar a cada escena un propósito, composición visual, duración, movimiento, relación con voz, paleta y recursos. Priorizar escenas específicas cuando una gráfica genérica no explique el tema. No imponer el estilo de un video a todas las marcas.
5. **Producción:** crear un manifiesto en la carpeta de código del proyecto; registrar únicamente la composición solicitada mediante `register.tsx` de su rama `production/<marca>/<proyecto>` (ver [Studio de producciones activas](active-studio.md)). Validar con `npm run project:validate -- ruta/al/manifiesto.json`.
6. **Diseño sonoro:** elegir música licenciada, efectos y ambiente; fijar ganancias, fundidos y ducking. Revisar sincronía, pronunciación y mezcla escuchando todo el video.
7. **Revisión:** producir fotogramas y una prueba corta; comprobar composición, contraste, safe zones, ritmo, títulos, datos, créditos y audio. Ajustar tras revisión. Exportar y usar `media:verify`. No considerar una prueba de CI sustituto de la revisión editorial humana.

## Contrato del manifiesto

Requeridos: version=1, brand, project, width, height, fps, theme y scenes. El schema es la fuente de verdad para cada tipo. Las dimensiones/FPS se definen por proyecto. Cada escena tiene id, kind, title, frames; transitionFrames (default 0) es el solapamiento con la anterior. Opcional: eyebrow, description, theme parcial. La duración total resta los solapamientos. No crear IDs duplicados, transiciones que consuman una escena ni audios fuera del montaje.

`theme` contiene background, foreground, accent, secondary, muted (hex de seis dígitos), font, displayFont, grain (0..1), grid (boolean) y vignette (0..1). Las fuentes predeterminadas son de sistema; para una marca, proporcionar fuentes autorizadas y cargar antes del render. Las rutas de recursos son relativas a la carpeta pública de su proyecto (no URLs, rutas absolutas ni traversal). Los archivos compartidos se copian o referencian desde componentes específicos, no se mezclan marcas.

`audio`: lista de objetos con src, role (voice/music/sfx), from, frames, trimBefore, volume, fadeIn, fadeOut, loop. La narración no se repite. `captions`: lista ordenada de {text,startMs,endMs}; si hay recorte o desplazamiento de audio, convertir tiempos relativos a la fuente a la línea de tiempo final antes de incorporarlos. `captionStyle` permite none, word, line; `captionWords` fija longitud de frase y `musicDuck` fija la atenuación de música. Registrar créditos en `sources` con reference, rights y asset opcional.

Para conectar una composición real: importar `EditorialVideo`, `editorialMetadata`, `projectSchema` y `durationInFrames`; parsear el JSON con projectSchema; pasar {project} como defaultProps y editorialMetadata como calculateMetadata al Composition, con width, height, fps y duración del manifiesto. Agrupar por marca en Root.tsx. No registrar composiciones hasta que exista la solicitud.

## Integraciones de IA (opt-in)

Las API pueden generar cargos y transmitir guiones/audio a terceros. No se llaman en CI ni durante un render. Usar voces y material autorizados, revisar términos, costos y privacidad. Cargar ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID y OPENAI_API_KEY mediante variables de entorno (por ejemplo, export en el shell); ELEVENLABS_MODEL_ID es opcional. No incluir secretos en código ni JSON.

```bash
npm run audio:voice -- guion.txt public/brands/<marca>/projects/<proyecto>/voice.mp3 public/brands/<marca>/projects/<proyecto>/words.json --allow-paid
npm run audio:transcribe -- voz.mp3 public/brands/<marca>/projects/<proyecto>/words.json es --allow-paid
npm run audio:sfx -- prompt.txt public/brands/<marca>/projects/<proyecto>/effect.mp3 2 --allow-paid
```

ElevenLabs devuelve audio y alineación de caracteres, agrupada en palabras. Whisper devuelve tiempos por palabra (whisper-1, verbose_json); archivos de hasta 25 MiB. No es obligatorio para narraciones de ElevenLabs, que incluyen alineación. Ambos resultados deben revisarse y ajustarse al montaje. Las salidas no sobrescriben archivos. El propietario confirmó disponer de Creator y haber guardado el secreto de ElevenLabs en GitHub; su validez y permisos efectivos quedan pendientes de una ejecución manual. No hay claves en el repositorio ni credenciales de OpenAI provisionadas por esta implementación. Para música usar recursos propios/licenciados; los efectos generados requieren aprobación. Imágenes y clips pueden importarse desde cualquier proveedor, no se genera contenido externo automáticamente.

## Pruebas

`npm test` verifica contratos, tiempos, rutas, proveedores simulados y validación multimedia. `npm run test:editorial` genera recursos sintéticos temporales (sin IA ni derechos externos), renderiza las once variantes de escena, mezcla audio, prueba subtítulos, transiciones y valida salida con FFprobe. No persiste proyectos ni registra composiciones. Revisar visualmente cada video comercial por separado.

### Plan de montaje, efectos locales y marca

`npm run project:plan -- ruta/manifiesto.json` valida el proyecto y devuelve una línea de tiempo JSON con frames, milisegundos, solapamientos, pistas y fuentes. Es una base para el storyboard y la revisión de sincronía, no un guion generado automáticamente. Las escenas admiten `transition` = fade, wipe o slide; `brandMark` opcional referencia un logo real del proyecto que se conserva durante el montaje. Lottie se restringe a JSON vectorial autocontenido sin imágenes externas.

`npm run audio:local -- whoosh 0.8 public/brands/<marca>/projects/<proyecto>/whoosh.wav` sintetiza recursos WAV sin API ni costes. Tipos: click, whoosh, impact, pulse y ambient. Son efectos básicos, no grabaciones realistas ni una biblioteca musical; audicionar antes de publicar.


## ElevenLabs desde GitHub Actions

Guardar `ELEVENLABS_API_KEY` en Settings > Secrets and variables > Actions > New repository secret. Permisos mínimos: texto a voz, voces (lectura), y efectos de sonido si se usa el CLI de SFX. No fijar una voz global: el flujo manual acepta un Voice ID distinto por producción.

En Actions > ElevenLabs - Audio y voces > Run workflow, seleccionar main. La operación `list` consulta el endpoint de lectura de voces (sin síntesis); puede filtrarse con `search`. Descargar el artefacto `elevenlabs-list` y consultar voices.json. Para sintetizar, elegir `voice`, indicar voice_id y text (máximo 5000 caracteres), y activar allow_paid. El modelo es Multilingual V2; para una primera prueba usar un texto de unos 100 caracteres. El artefacto `elevenlabs-voice` contiene narration.mp3, words.json y metadata.json. El tiempo de la última palabra no equivale necesariamente a la duración del audio. Mover los recursos aprobados a la carpeta pública del proyecto, escuchar y verificar su duración antes de montar.

El workflow solo se ejecuta manualmente desde main, no durante CI. No imprime la clave, no modifica el repositorio, no necesita npm install, y conserva artefactos durante tres días accesibles a usuarios autorizados del repositorio. No enviar guiones confidenciales como entradas de Actions; pueden quedar registrados como metadatos de ejecución. No repetir una generación automáticamente tras un error (podría haber consumido créditos). El límite de texto reduce el riesgo, pero no fija el precio real: verificar tarifas/voz y créditos en ElevenLabs. La autorización del flujo es por ejecución. Rotar y revocar claves filtradas.

Para la primera validación de extremo a extremo seguir [la guía de primera producción](first-production.md). No confundir CI verde con una llamada real al proveedor.

## Eleven v4 y recuperación de tomas aprobadas

El workflow permite elegir `eleven_v4` para síntesis manual con estabilidad 0.50, similitud 0.75 e intensidad de clonación 0.00, aplicadas solo a la solicitud; el valor predeterminado sigue siendo Multilingual V2. Las etiquetas entre corchetes se excluyen de subtítulos. Si el proveedor no devuelve alineación utilizable en v4, preservar el MP3 y marcar la ausencia de tiempos; no regenerar automáticamente. Los contratos han sido comprobados con respuestas simuladas; aún falta probar el endpoint real para v4.

Para reutilizar una generación hecha en la interfaz de ElevenLabs, activar únicamente Historial: Leído en la clave (si el propietario autoriza ese acceso). El modo `history` del workflow usa exclusivamente GET, sin síntesis, con `recovery_request` JSON: voiceId, model, text, from/to (ISO UTC, máximo siete días), sha256 del archivo descargado y packetSha256 de los paquetes MP3. `ffmpeg -v error -i archivo.mp3 -map 0:a:0 -c:a copy -f hash -hash sha256 -` obtiene la segunda huella. La búsqueda queda limitada a voz, modelo, texto y ventana; se exige coincidencia SHA-256 del archivo o del flujo de audio comprimido antes de aceptar la toma. Si no hay marcas disponibles o no corresponden al texto hablado, se conserva el audio y se deja words.json vacío, sin inventar tiempos ni ejecutar una API de alineación pagada. El artefacto `elevenlabs-history` incluye solo la toma aprobada, tiempos (si existen) y metadatos minimizados. No se cambia la voz global ni se accede a otros contenidos del historial. Las credenciales y los datos brutos no se registran en logs. Fuentes: https://elevenlabs.io/docs/api-reference/history/get, https://elevenlabs.io/docs/api-reference/history/get-audio y https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps.

## Transcripción de grabaciones desde ChatGPT

Preferir el complemento oficial de ElevenLabs conectado a ChatGPT. Con consentimiento para tratar el audio y consumir créditos incluidos, seleccionar el archivo si el complemento requiere su picker y recuperar una sola vez el texto y las marcas por palabra. Verificar nombres propios y tiempos contra la grabación; convertir segundos a milisegundos para el contrato editorial. Si el proveedor devuelve un intervalo de duración cero, ajustar su fin al menos 1 ms sin alterar los demás tiempos. Conservar el JSON de trabajo en almacenamiento privado y reutilizarlo al revisar la edición. No subir grabaciones ni transcripciones confidenciales al repositorio público. No solicitar nuevos secretos, hosting, colas ni credenciales para cada producción. Si falta acceso, indicar el paso mínimo necesario sin iniciar otro desarrollo de infraestructura.

## Variantes cinematográficas opt-in
Las escenas image y video pueden indicar layout: full-bleed y showTitle (false por defecto para full-bleed). grade acepta contrast, saturation, warmth y vignette acotados. En image, camera admite move (static, push, pull, pan-left, pan-right), intensity 0..1 y layers (src local, depth 0..1, opacity, fit). Las capas deben estar recortadas correctamente; no se generan mapas de profundidad automáticamente. Las escenas sin estos campos conservan su diseño anterior. Ver docs/ai-film-studio.md.
