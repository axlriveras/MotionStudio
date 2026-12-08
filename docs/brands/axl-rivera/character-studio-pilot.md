# Character Studio — piloto 01

> **Punto de reanudación (2026-12-08):** V2 visual aprobada en previsualización alternativa. Voice Studio V3 implementado; voces neuronales, alineación fonética y render nativo pendientes. Leer primero el [manual técnico consolidado](../../character-voice-studio.md) y las secciones de evidencia y paquete Mac al final de este documento.

## Alcance

Prueba experimental solicitada de animación de personajes para MotionStudio, bajo la marca Axl Rivera (decisión provisional de organización). ID: `ARCharacterStudioPilot`. Vertical 1080×1920, 30 FPS, 360 frames (12 s; revision 02). Rama independiente. Inspiración visual: referencia de video compartida por el usuario; no se incluyen fotogramas, personajes, logotipos, audio ni recursos de terceros de dicha referencia. Luma y Nox son diseños originales procedurales.

## Dirección visual

Oficina nocturna, lluvia ante una ventana, escritorio cálido, monitor con código abstracto, paleta índigo y ámbar, luz lateral cálida y contraluz azul. Personajes 3D estilizados con bordes oscuros, sombreado toon, expresiones y poses articuladas, cámara espacial y grano sutil. El subtitulado utiliza texto original de prueba. No es una recreación exacta de la técnica del video de referencia.

## Plan de planos

Ver `src/brands/axl-rivera/projects/character-studio-pilot/shot-plan.json`. Cinco planos continuos, cortes en 48, 114, 180 y 270. Animación determinista basada en frame; la lluvia y las luces usan semillas fijas. Boca aproximada a los intervalos de diálogo, no lip-sync con fonemas ni voz real.

## Componentes

- `src/shared/character-studio/CharacterEngine.tsx`: formas redondeadas, material toon, diseño, miradas, parpadeo, gesto, salto y boca de prueba.
- `src/shared/character-studio/CameraDirector.tsx`: planos con interpolación espacial y cortes exactos.
- `src/shared/character-studio/RainyStudio.tsx`: entorno, iluminación, lluvia, edificio, monitor y escritorio.
- `CharacterStudioPilot.tsx`: composición, actuación y subtítulos.

No se agregan paquetes, workflows, servicios pagados, audio, secretos ni renders al repositorio. Todos los activos son geometría y gráficos procedurales.

## Validación pendiente en entorno Node 22 con dependencias instaladas

```sh
npm run doctor
npm test
npm run typecheck
npm run film:plan -- src/brands/axl-rivera/projects/character-studio-pilot/shot-plan.json
npm run compositions
npm run test:film-3d
npm run dev
npm run still -- ARCharacterStudioPilot out/character-studio/frame-100.png --frame=100 --gl=angle
npm run still -- ARCharacterStudioPilot out/character-studio/frame-134.png --frame=134 --gl=angle
npm run still -- ARCharacterStudioPilot out/character-studio/frame-310.png --frame=310 --gl=angle
npm run render:social -- ARCharacterStudioPilot out/character-studio/pilot.mp4 --gl=angle
npm run media:verify -- out/character-studio/pilot.mp4 vertical
```

Revisar inicio, fin, los cuatro cortes, encuadre, sombras de contacto, orientación de ojos, articulaciones y legibilidad. No se considera visualmente aprobado hasta inspeccionar render real. El piloto no contiene pista de audio; el siguiente hito después de aprobar la imagen es voz original y sincronización fonética, sin llamadas pagadas automáticas.

## Revisión 02 — ritmo y actuación

El usuario aprobó la dirección visual de la previsualización 3D alternativa y solicitó mayor velocidad. Se conserva diseño, paleta y entorno. El piloto pasa de 450 a 360 fotogramas a 30 fps; no se acelera globalmente por posproducción. Se introducen poses de anticipación, énfasis, sobrepaso y recuperación, salto parabólico, squash/stretch con volumen aproximado, inclinaciones, reacción de ojos y arrastre de antena. El contacto de Nox ocurre en el frame 134 (4.47 s). `performance.ts` contiene curvas deterministas reutilizables; `scripts/character-performance.test.mjs` cubre sus invariantes.

La previsualización alternativa no equivale al render WebGL de Remotion. Para la revisión de ritmo se preparan voces sintéticas locales provisionales y efectos procedurales (lluvia, despegue, contacto y cierre); no se activan proveedores de pago. El código de la composición nativa permanece sin audio hasta la integración y validación de las voces definitivas. No se declara lip-sync fonético: las bocas se animan por intervalos de diálogo.

Puntos críticos de revisión nativa: frames 47/48, 113/114, 124/134/143, 179/180, 269/270, 297/298 y 359; revisar que los personajes no se superpongan, que el contacto permanezca sobre el escritorio y que no se recorten antena ni extremidades.

## Revisión 03 — Voice Studio (local, opt-in)

El montaje V2 aprobado permanece en 360 frames a 30 fps. `dialogue.json` centraliza los cinco intervalos de diálogo y las identidades originales; el último se genera como dos tomas. `src/shared/character-studio/voice.ts` acepta una pista local y amplitudes de boca por personaje; opcionalmente consume visemas ya alineados. Sin props, V2 conserva su actuación original. No se afirma que el seguidor de amplitud sea alineación fonética.

### Mac Apple Silicon: ruta neuronal propuesta (pendiente de prueba real)

Requisitos: Mac Apple Silicon compatible con MLX, Python compatible con la versión de MLX-Audio, espacio y memoria suficientes. Instalar en un entorno virtual aislado, nunca en CI. Revisar la versión y licencia de los modelos y dependencias. Descargar manualmente en una máquina con red:

```bash
python3 -m venv .venv-voice
source .venv-voice/bin/activate
python -m pip install mlx-audio numpy soundfile huggingface_hub
hf download mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16 --local-dir "$HOME/Models/qwen-voice-design"
hf download mlx-community/Qwen3-TTS-12Hz-0.6B-Base-bf16 --local-dir "$HOME/Models/qwen-voice-base"
```

Los comandos de descarga tienen consumo de datos y disco; no invocan una API de síntesis pagada. No ejecutar en equipos incompatibles. Consultar documentación del [modelo](https://github.com/Blaizzy/mlx-audio/blob/main/docs/models/tts/qwen3-tts.md) y [Qwen](https://github.com/QwenLM/Qwen3-TTS). No se verificó el rendimiento de esos modelos en el Mac del usuario.

```bash
python scripts/character-voice.py design --takes out/character-studio/takes-v3 --model-dir "$HOME/Models/qwen-voice-design"
```

Escuchar reference-Luma.wav y reference-Nox.wav: comprobar que leen literalmente la referencia de dialogue.json y aprobar timbre, pronunciación y acento. Estas referencias son voces sintéticas originales, no voces de personas reales. Sólo después:

```bash
python scripts/character-voice.py synthesize --takes out/character-studio/takes-v3 --model-dir "$HOME/Models/qwen-voice-base" --approve-synthetic-references
python scripts/character-voice.py assemble --takes out/character-studio/takes-v3 --name v3
npm run render:social -- ARCharacterStudioPilot out/character-studio/v3.mp4 --gl=angle --props=out/character-studio/v3.json
```

La fase assemble necesita FFmpeg disponible como ejecutable (usar --ffmpeg con la ruta de un binario compatible si no está en PATH). No sobrescribe tomas ni WAV exportados; elige otro nombre/carpeta para iterar. Si una toma necesita aceleración mayor a 12 %, pide una nueva interpretación. Es posible importar seis WAV aprobados (01-Luma.wav, 02-Nox.wav, 03-Luma.wav, 04-Nox.wav, 05-Luma.wav, 05-Nox.wav) desde cualquier motor local, incluyendo Chatterbox, sin dependencias MLX para la fase assemble. Puede añadirse cama sonora WAV de duración exacta a 48 kHz con --ambience; por defecto sólo mezcla voz. El motor neural no se ejecuta durante render ni en CI.

Los visemas precisos deben provenir de alineación revisada. El adaptador acepta un JSON de arrays por hablante con objetos {from,end,shape} en frames absolutos; shapes: rest,A,E,I,O,U,MBP,FV. Usar --visemes sólo después de verificar que corresponden al WAV ya recortado y ajustado. El montaje de amplitud es la alternativa cuando no hay alineación verificada.

Audición alternativa realizada fuera de Remotion con eSpeak y FFmpeg; imagen V2 remuxada sin recodificar. No equivale a un render con visemas ni a voces Qwen. No se instalaron modelos neuronales en el entorno sin red. El script Python, MLX y el render nativo requieren comprobación en el equipo con dependencias; no se incorporan nuevos workflows ni servicios de pago.

## Revisión 03.1 — ruta neuronal ligera y diagnóstico

Se conserva la versión aprobada: mismos planos, 360 frames a 30 fps. Se amplía `scripts/character-voice.py` con `probe` (solo lectura) y `piper` (inferencia local, sin API). En Qwen Base se solicita español explícitamente. Piper no sustituye la dirección emocional de Qwen VoiceDesign: permite probar voces preentrenadas y rápidas, sin GPU. No se afirma que el timbre asignado sea adecuado hasta escucharlo.

En un entorno Python compatible con Piper, desde el repositorio:

```bash
python3 -m venv .venv-voice
source .venv-voice/bin/activate
python -m pip install piper-tts numpy soundfile
mkdir -p out/voice-models
(cd out/voice-models && python -m piper_tts.download_voices es_MX-ald-medium es_MX-claude-high)
python scripts/character-voice.py probe --takes out/character-studio/takes-piper --luma-model out/voice-models/es_MX-ald-medium.onnx --nox-model out/voice-models/es_MX-claude-high.onnx
```

Los dos modelos ONNX pesan aproximadamente 126 MB combinados, sin contar paquetes. Son candidatos a audición, no una asignación aprobada: intercambiar los argumentos si corresponde. Antes de sintetizar, escuchar muestras y revisar las fichas individuales y las licencias del dataset y modelo, especialmente para uso comercial: [ald](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_MX/ald/medium), [claude](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_MX/claude/high). El motor Piper actual se distribuye bajo GPL; mantenerlo como herramienta local independiente, no redistribuir sin revisar obligaciones. API consultada: https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/API_PYTHON.md.

Una vez aprobadas las muestras y licencias:
```bash
python scripts/character-voice.py piper --takes out/character-studio/takes-piper --luma-model out/voice-models/es_MX-ald-medium.onnx --nox-model out/voice-models/es_MX-claude-high.onnx --voice-licenses-reviewed
python scripts/character-voice.py assemble --takes out/character-studio/takes-piper --name piper-v3
npm run render:social -- ARCharacterStudioPilot out/character-studio/piper-v3.mp4 --gl=angle --props=out/character-studio/piper-v3.json
```

Entre piper y assemble, escuchar las seis tomas; si alguna no cabe, ajustar interpretación en una carpeta nueva. Los comandos de instalación y descarga son manuales; no se ejecutan desde CI ni el script de síntesis. Requiere FFmpeg local compatible; se puede pasar --ffmpeg con ruta explícita.

Evidencia: entorno de esta conversación Linux x86_64, sin MLX-Audio, Piper ni pesos, sin resolución DNS de los servidores necesarios. Se reprodujo localmente la lógica decode/trim/fit/mezcla/envolvente del ensamblador con las seis tomas provisionales eSpeak existentes: PCM estéreo, 48 kHz, exactamente 12 s, pico de muestra -2.78 dBFS, 360 niveles por personaje, todos dentro del intervalo [0,1] y de sus cues. No es un test de la inferencia Piper/MLX, de alineación fonética, loudness integrado ni de render nativo. No se ha ejecutado síntesis neuronal. No se iniciaron workflows ni servicios de pago.

## Revisión 03.2 — paquete portátil para Mac (2026-12-08)

Decisión: priorizar Qwen VoiceDesign/Base de 4 bits para generar identidades originales. Piper permanece experimental mientras se esclarecen procedencia y derechos de los modelos de voz propuestos. No se sustituye el montaje V2. La ruta portátil se entrega por separado en `VoiceStudio-Mac-Qwen-V3.zip`; no es un instalador remoto ni contiene modelos neuronales o voces Qwen ya generadas.

### Inventario y huellas verificadas el 8 de diciembre

| Artefacto | Estado / contenido |
| --- | --- |
| `character-studio-previsualizacion.mp4` | V1 alternativa, parcial: 145 frames, 540×960, 15 FPS, 9.666667 s, H.264, sin audio. |
| `character-studio-v2.mp4` | Baseline visual aprobado: 540×960, 360 frames, 30 FPS, 12 s, H.264/AAC estéreo 48 kHz. |
| `character-studio-v3-audicion.mp4` | Audición con síntesis tradicional local provisional; mismos 360 frames y mismas especificaciones que V2, sin cambio de pista de imagen. |
| `VoiceStudio-Mac-Qwen-V3.zip` | Archivo íntegro comprobado con unzip -t, 6 entradas; incluye copia byte a byte de V2. No versionado en Git. |

SHA-256 del ZIP: `9cd274fa5c76e3644b0613e4f19d04d18c5caaa5782270fd1e9f7e7392149bd7`  
SHA-256 del archivo MP4 V2 (igual al video-v2.mp4 del ZIP): `7911bda5be9ffec9348b693858d7e3dee5841883a6929704eff02adecaff82bf`  
SHA-256 del archivo MP4 de audición V3: `59c34200520a5aa50e88fd601009c23f2f1fe3d5fa68e335a415bd21d06f42cc`  
SHA-256 de la pista H.264 copiada de V2 y V3, medida con FFmpeg: `ffb6572551a2e5d0ae0a2f3755caae6d031be799d0433cc358cf4bf3eef81b34`.

Los MP4 completos tienen hashes distintos porque cambió el audio; el hash de video coincide. Esta comprobación se refiere a los archivos alternativos, no a la composición nativa WebGL. Guardar el ZIP original y los previews en almacenamiento autorizado: sus archivos binarios y scripts portátiles están en la entrega de la conversación, no en el repositorio. La rama conserva el adaptador Python de repositorio, que no es byte a byte el script portátil.

Contenido del ZIP bajo VoiceStudio-Mac/:

| Archivo | Función |
| --- | --- |
| LEEME.txt | Requisitos, instrucciones y licencias de referencia. |
| dialogue.json | Perfiles, cinco frases y 360 frames; sin campo highlight respecto al JSON del repositorio. |
| qa-prueba-local.json | Reporte de prueba con eSpeak; no inferencia MLX. |
| video-v2.mp4 | Copia del baseline V2. |
| voice-studio.sh | Lanzador; comprueba macOS arm64, Python 3.11+, FFmpeg/FFprobe y solicita confirmación de setup. |
| voice.py | Descarga explícita, diseño, síntesis, ensamblado de WAV/stems, copia de video y QA. |

Verificados en esta sesión: integridad del ZIP, metadatos de los tres MP4, igualdad de hash de pista de imagen V2/V3, igualdad de hash de archivo V2 incluido, sintaxis Bash del lanzador y AST de Python del script portátil. No se ejecutó setup ni inferencia.

### Procedimiento portátil

Mac Apple Silicon con Python 3.11+ compatible con MLX, FFmpeg/FFprobe y espacio suficiente. El paquete recomienda 10 GB libres; estima 4.02 GB de pesos más dependencias. No se conoce RAM, modelo exacto ni compatibilidad del Mac del propietario. Revisar los scripts y licencias antes de instalación. El lanzador fija mlx-audio[tts]==0.6.9; otras dependencias Python no están totalmente fijadas y las descargas de pesos no fijan revisión, por lo que registrar versiones y revisiones efectivamente usadas antes de reproducir comercialmente.

```bash
bash voice-studio.sh setup
bash voice-studio.sh design
# Escuchar ambas referencias y comprobar texto, timbre y acento.
bash voice-studio.sh synthesize --approved
# Escuchar y aprobar las seis tomas.
bash voice-studio.sh assemble --approved
```

Setup es la fase que instala dependencias en .venv y descarga pesos con confirmación. Design/synthesize usan models/design y models/base locales; conservan WAV existentes. Si una referencia o toma no convence, guardar la anterior fuera de la carpeta takes antes de regenerar. La ruta de generación neuronal es provisional y debe validarse en Mac real. Si una toma no cabe con tempo <=1.12x, el ensamblador se detiene. Para iterar mezcla sin sobrescribir: `bash voice-studio.sh assemble --approved --output resultado-v3b`.

Salida: resultado-v3/character-studio-v3.mp4, voice-v3.wav, dialogue-stem.wav, ambience-stem.wav, voice-props.json y qa.json. La cama de lluvia y acentos se sintetiza proceduralmente; el audio anterior del video se sustituye, no se mezcla con diálogos duplicados. El portátil verifica que el hash de video no cambie, 360 frames y duración de audio próxima a 12 s. No modifica la boca en el MP4 copiado. Para render con boca, copiar voice-v3.wav a `public/brands/axl-rivera/projects/character-studio-pilot/voice-local/voice-v3.wav` y utilizar voice-props.json con la composición del repositorio. El WAV y los props no deben versionarse.

Reporte incluido qa-prueba-local.json (fixture eSpeak, no Qwen): 360 frames, 30 fps, audio 12 s a 48 kHz, pico de muestra -1.94 dBFS, seis tomas. No confundir con el pico -2.78 dBFS de la prueba anterior del ensamblador de repositorio: corresponden a mezclas distintas. No se midió true peak ni loudness integrado. `phoneme_alignment=false`, `mlx_inference_tested=false`.

## Registro de decisiones y continuidad

| Hito | Commit de referencia / evidencia | Aprobación / estado |
| --- | --- | --- |
| V1: motor, cámaras, escenario y composición de 15 s | [ebc1055](https://github.com/axlriveras/MotionStudio/commit/ebc105525bbac837ae5f56c0304f5e93f90fbd7d) | Prueba alternativa parcial; el usuario pidió mayor fluidez y velocidad. |
| Corrección de visor, skyline y encuadres | [2c6406f](https://github.com/axlriveras/MotionStudio/commit/2c6406f3b7efe41870a611a539a619ffdb8c31e7) | Cambios en código; revisión nativa pendiente. |
| V2: animación a 12 s / 30 FPS, actuación y tests | [4e950eb](https://github.com/axlriveras/MotionStudio/commit/4e950eba38f083c3accfb9fc0d7a11809e3d0c55) | Usuario aprobó con entusiasmo la previsualización alternativa con audio provisional. Mantener montaje y diseño. |
| V3: props de audio, perfiles, visemas opcionales y flujo local | [a967172](https://github.com/axlriveras/MotionStudio/commit/a9671721587a0190bf506f5ce9c959446fbd9177) | Implementado; audición provisional disponible; voz neuronal no aprobada. |
| V3.1: diagnóstico y Piper | [a28071a](https://github.com/axlriveras/MotionStudio/commit/a28071ad2b1593688f0a6a520f8fdb74695c76a8) | Implementado; test de síntesis pendiente; no usar candidatos para uso comercial sin aclarar derechos. |
| V3.2: portátil Qwen 4bit | ZIP y hashes arriba | Entregado y verificado estructuralmente; instalación/generación real pendiente. |

## Ledger de planos (V2 aprobada, 30 FPS)

Fuente de intervalos: shot-plan.json y dialogue.json. Fin exclusivo.

| Plano | Frames | Tiempo | Intención / actuación |
| --- | --- | --- | --- |
| establish | [0,48) | 0.00–1.60 s | Presentación de oficina, Luma y lluvia; push de cámara. |
| luma | [48,114) | 1.60–3.80 s | Curiosidad, mirada y gesto rápido. |
| nox-entry | [114,180) | 3.80–6.00 s | Salto de Nox (114–134), ápice 124, contacto 134, reacción de Luma. |
| reaction | [180,270) | 6.00–9.00 s | Intercambio de miradas y gestos. |
| payoff | [270,360) | 9.00–12.00 s | Plano grupal, entusiasmo, rebotes y pausa final. |

Guion exacto, sin reescritura:

| ID | Hablante | Frames | Tiempo | Diálogo | Intención vocal propuesta |
| --- | --- | --- | --- | --- | --- |
| 01 | Luma | [53,106) | 1.77–3.53 s | ¿Escuchaste eso? | Curiosa, ligero ascenso interrogativo. |
| 02 | Nox | [137,176) | 4.57–5.87 s | ¡Una nueva idea! | Entrada entusiasta, sorpresa. |
| 03 | Luma | [184,231) | 6.13–7.70 s | ¿La hacemos realidad? | Complicidad e iniciativa. |
| 04 | Nox | [234,268) | 7.80–8.93 s | ¡Por supuesto! | Seguro, respuesta inmediata. |
| 05 | Ambos | [280,329) | 9.33–10.97 s | ¡A trabajar! | Cierre enérgico; dos tomas independientes. |

Los tiempos son ventanas del montaje, no timestamps fonéticos medidos.

## Cierre y siguiente acción

- [x] Código y documentación de los motores, piloto y flujos de voz en la rama.
- [x] Baseline alternativo V2 aprobado por el usuario y auditado mediante hash.
- [x] Audición V3 sin recodificar la imagen.
- [x] Paquete portátil con guía e informe de prueba entregado.
- [ ] Ejecutar setup en Mac compatible (con consentimiento de descarga) y registrar entorno.
- [ ] Diseñar y escuchar las dos referencias neuronales originales; cotejar transcripciones y aprobar ambas.
- [ ] Sintetizar y escuchar seis tomas; regrabar las que no encajen; aprobar mezcla.
- [ ] Revisar audición neuronal MP4 conservando la imagen V2.
- [ ] Ejecutar typecheck, pruebas completas, render 3D nativo de la composición y QA de cortes y contacto. Los tests de curvas y boca se reportaron aprobados en sesiones anteriores; no equivalen a verificación de todo el proyecto.
- [ ] Obtener alineación fonética real, renderizar la boca con props y comprobar sincronía/lectura/expresiones. Medir audio final y aprobar entrega.
- [ ] Revisar derechos, versiones y coste real de operación antes de uso comercial; sólo integrar main mediante PR autorizado.

**No se han activado workflows, llamadas pagadas ni cambios de dependencias npm para esta producción. No se ha verificado la calidad de Qwen ni Piper.** Preservar las ramas de otras producciones. La prioridad siguiente es escuchar voces reales, no añadir otro motor o rediseñar el video.
