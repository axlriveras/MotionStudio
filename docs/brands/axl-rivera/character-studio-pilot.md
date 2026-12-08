# Character Studio — piloto 01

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
