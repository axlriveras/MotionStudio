# Character Studio + Voice Studio — manual técnico

**Actualizado:** 2026-12-08 · **Estado:** implementación experimental en `feat/character-studio-pilot`, no fusionada a main.  
**Producción de referencia:** [piloto Luma y Nox](brands/axl-rivera/character-studio-pilot.md). Leer también [manual audiovisual](ai-film-studio.md), [producción](production.md), [mantenimiento](maintenance.md) y `AGENTS.md`.

## 1. Objetivo y decisiones de arquitectura

Construir animación narrativa de personajes originales, reutilizable en publicidad, ficción, explicadores y piezas editoriales, sin producir cada plano como un clip independiente de IA. La geometría, iluminación, actuación, cámara, subtítulos y audio se gobiernan por una línea temporal determinista. Los activos de cada producción conservan su marca y derechos.

La implementación utiliza Node 22, React 19.2.0, Remotion y @remotion/three y @remotion/media 4.0.549, Three.js 0.187.0, React Three Fiber 9.8.2 y TypeScript ~5.9.3. Son versiones declaradas en package.json de esta rama; consultar lockfile para resoluciones. No se han agregado dependencias npm para este piloto. Python y los motores locales de voz son opcionales y se ejecutan fuera de Remotion, en entornos virtuales separados.

Flujo:

```text
Brief / guion y dirección artística
  -> shot-plan.json + dialogue.json (frames absolutos)
  -> CharacterEngine + performance + CameraDirector + entorno 3D
  -> Remotion (composición, subtítulos y audio local opcional)
  -> previsualización y aprobación de imagen
  -> Voice Studio: diseño de voces / tomas WAV independientes
  -> escucha, ajuste limitado, mezcla y manifest de voz
  -> audición con imagen intacta o render nativo con boca sincronizada
  -> QA de imagen, audio, derechos y exportación
```

No se incorpora un rig esquelético humano completo, físicas/IK ni un sistema de alineación fonética automático. Las poses son articulaciones de grupos 3D procedurales. La herramienta es reutilizable en proyectos compatibles, no un estudio terminado de propósito general: las voces y el ensamblador actuales tienen convenciones específicas de Luma y Nox.

## 2. Mapa de implementación

| Ruta | Contrato y responsabilidad |
| --- | --- |
| `src/shared/character-studio/CharacterEngine.tsx` | `CharacterDesign`, `Performance`, `CharacterEngine`, `RoundedProp`, `LUMA`, `NOX`. Geometría redondeada, material toon de tres niveles, mirada, parpadeo, boca, brazos, salto, inclinación, volumen aproximado y antena. |
| `src/shared/character-studio/performance.ts` | `keys`, `accent`, `jump`, `landingStretch`. Curvas de actuación sin estado acumulado. |
| `src/shared/character-studio/CameraDirector.tsx` | `Shot`: intervalo [from,end), posición de cámara inicial/final, objetivo inicial/final, FOV. Interpolación y cortes de cámara. |
| `src/shared/character-studio/RainyStudio.tsx` | Oficina nocturna, escritorio, monitor, edificios, lluvia, luces y props originales procedurales. Semillas fijas. |
| `src/shared/character-studio/voice.ts` | `VoiceTrack`, `MouthPose`, `validateVoiceTrack`, `mouthAt`. Valida pista local y niveles; interpreta visemas externos opcionales. |
| `src/brands/axl-rivera/projects/character-studio-pilot/CharacterStudioPilot.tsx` | Orquestación de cinco planos, actuación, subtítulos, grano y audio opcional; `PILOT_FRAMES=360`. |
| `src/brands/axl-rivera/projects/character-studio-pilot/shot-plan.json` | Plan de planos de la producción. |
| `src/brands/axl-rivera/projects/character-studio-pilot/dialogue.json` | Guion, ventanas de diálogo y referencias vocales. |
| `src/Root.tsx` | Registra `ARCharacterStudioPilot` en carpeta Axl Rivera. |
| `scripts/character-voice.py` | Diagnóstico, Qwen/MLX, Piper, mezcla WAV y props. |
| `scripts/character-performance.test.mjs`, `scripts/character-voice.test.mjs` | Cuatro pruebas unitarias por módulo: ocho casos en total. |
| `public/brands/<marca>/projects/<proyecto>/voice-local/` | WAV de render local ignorados por Git. |
| `out/`, `.venv-voice/` | Tomas, pesos bajo out si se elige esa ubicación, props, resultados y entorno Python local; no versionar. |

## 3. Cómo producir una nueva escena

1. Definir marca, proyecto, propósito, formato, FPS y duración. Mantener código bajo src/brands y documentación bajo docs/brands. No restaurar composiciones ajenas.
2. Diseñar una silueta reconocible, colores, forma del cuerpo, ojos, visor y accesorios. Para personajes de terceros usar exclusivamente material con derechos.
3. Preparar shot-plan.json y comprobar que todos los intervalos cubran la composición sin huecos ni solapamientos involuntarios. Coordinar diálogo, poses, contacto con suelo/props, encuadres, reacciones y pausas.
4. Usar `useCurrentFrame()` y `useVideoConfig()` como reloj. Las poses deben ser idénticas si los fotogramas se renderizan fuera de orden; no usar reloj de pared, useFrame acumulativo, Math.random sin semilla ni física dependiente de reproducción.
5. Configurar ThreeCanvas con dimensiones de composición y CameraDirector. Mantener gráficos y subtítulos HTML fuera del canvas. Probar `--gl=angle` en render local.
6. Dar peso a acciones con anticipación, acento, seguimiento y reposo. `keys` requiere puntos ordenados, `accent` dura 24 frames y `jump` vuelve a cero al aterrizar. El piloto corre a 30 fps; adaptar valores de tiempo al FPS de nuevas producciones.
7. Renderizar fotogramas representativos y una prueba corta. Revisar poses extremas, contacto, recortes, parpadeo, iluminación y continuidad. Aprobar imagen antes de cambiar el montaje o extender la historia.

## 4. Voice Studio: decisión de motores

| Motor | Uso propuesto | Estado |
| --- | --- | --- |
| Qwen3-TTS VoiceDesign + Base (MLX-Audio) | Ruta preferida para crear dos identidades sintéticas originales y reutilizarlas por referencia de audio/texto. Mac Apple Silicon. | Adaptador y paquete portátil implementados; inferencia pendiente de prueba real. |
| Piper | Ruta ligera de CPU, voces preentrenadas es_MX. | Adaptador implementado, inferencia no probada; modelos ald/claude solo candidatos experimentales. |
| Chatterbox / otros TTS locales | Producir WAV compatibles para importar. | Sin adaptador específico ni prueba; ensamblado admite WAV externos aprobados. |
| eSpeak | Voz provisional para comprobar edición, tiempos y mezcla. | Utilizado en previsualizaciones y fixtures; no representa calidad neuronal. |
| ElevenLabs | Integración previa del estudio, ajena a este piloto. | No usada ni requerida; no activar automáticamente. |

Modelos propuestos para el portátil:
- [Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit).
- [Qwen3-TTS-12Hz-0.6B-Base-4bit](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-0.6B-Base-4bit).
- [Modelo original Qwen](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) y [documentación MLX-Audio](https://github.com/Neywa-Labs/mlx-audio/blob/main/docs/models/tts/qwen3-tts.md).

El paquete estima 4.02 GB de pesos más dependencias y espacio temporal; recomienda 10 GB libres. No equivale a un requisito de RAM ni garantiza rendimiento en una MacBook Air específica. La edición de repositorio también documenta modelos bf16, de mayor tamaño. Preferir 4bit para la primera prueba en equipo compatible.

Revisar licencias de motor, pesos, datos de entrenamiento y cualquier referencia antes de uso comercial. Qwen se documenta como Apache-2.0 en las fichas de los modelos indicados; verificar la revisión exacta descargada y sus condiciones. Piper GPL tiene obligaciones de redistribución; no confundir licencia del motor con los derechos de cada voz. Las fichas de [ald](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_MX/ald/medium) y [claude](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_MX/claude/high) requieren revisión específica de procedencia: no se consideran aprobadas para explotación comercial. No clonar voces reales sin consentimiento y derechos. Los perfiles del piloto son diseños originales, no imitaciones.

## 5. Operación local de voz (repositorio)

En el checkout de esta rama, preparar un entorno virtual aislado con Python compatible y FFmpeg/FFprobe local. La documentación del proyecto conserva los comandos de descarga de pesos y dependencias; la instalación es manual y requiere red. No ejecutar instalación en CI ni durante el render.

```bash
python scripts/character-voice.py probe --takes out/character-studio/takes-v3
python scripts/character-voice.py design --takes out/character-studio/takes-v3 --model-dir "$HOME/Models/qwen-voice-design"
# Escuchar referencias originales y cotejar su texto con dialogue.json.
python scripts/character-voice.py synthesize --takes out/character-studio/takes-v3 --model-dir "$HOME/Models/qwen-voice-base" --approve-synthetic-references
# Escuchar cada toma antes del ensamblado.
python scripts/character-voice.py assemble --takes out/character-studio/takes-v3 --name v3
```

Los directorios de modelos deben existir y contener config.json. Para Piper usar los argumentos --luma-model, --nox-model y --voice-licenses-reviewed, exclusivamente después de verificar modelos y derechos. Las instrucciones concretas constan en la [bitácora del piloto](brands/axl-rivera/character-studio-pilot.md).

Formato de toma: WAV por intervención y hablante. El último diálogo compartido se genera como dos tomas. La lógica actual convierte a mono 48 kHz, filtra graves y agudos, recorta silencio exterior, conserva pausas internas, limita el ajuste de tempo a 1.12x, aplica fades y nivela cada toma antes de panoramizar y mezclar. Si una frase es larga, regrabar con intención más concisa; no alterar el montaje aprobado ni cortar palabras. En el script de repositorio, revisar especialmente el recorte residual de hasta 30 ms tras atempo; en la herramienta portátil se comprueba además si ese resto contiene señal audible. Con --ambience se admite una pista independiente de la misma duración a 48 kHz; nunca superponer un mix viejo con diálogos duplicados.

El ensamblador escribe una mezcla bajo voice-local y un JSON de props en out. No sobrescribir archivos ni guardar modelos, tomas o renders en el historial Git.

## 6. Contrato de audio y lip-sync

`VoiceTrack` incluye track (ruta pública relativa al proyecto y WAV), fps, frames, envelope (un array por hablante con exactamente frames niveles finitos entre 0 y 1) y visemes opcionales. Los datos de visema son intervalos [from,end) en frames absolutos, ordenados, sin solapamiento por hablante. Shapes: rest, A, E, I, O, U, MBP, FV.

El seguidor de amplitud sólo aproxima apertura de boca usando RMS de cada frame. No conoce fonemas, consonantes, lengua ni expresión semántica. Los visemas alineados tienen prioridad; MBP/rest cierran los labios. No inventar timestamps fonéticos: obtenerlos de una alineación revisada del audio final y verificarlos en reproducción. No generar el audio o acceder a modelos desde React/Remotion.

Con el WAV y las props:

```bash
npm run render:social -- ARCharacterStudioPilot out/character-studio/v3.mp4 --gl=angle --props=out/character-studio/v3.json
npm run media:verify -- out/character-studio/v3.mp4 vertical --require-audio
```

La composición sin props mantiene la V2 silenciosa de Remotion con movimiento de boca provisional. El video V2 alternativo aprobado sí contiene sonido provisional. Audición MP4 con -c:v copy conserva la imagen y por tanto NO actualiza la boca. El render nativo con props sí puede modificar la boca y debe recibir aprobación visual adicional.

## 7. QA y liberación

Antes de entregar:
```bash
npm run doctor
npm test
npm run typecheck
npm run film:plan -- src/brands/axl-rivera/projects/character-studio-pilot/shot-plan.json
npm run compositions
npm run test:film-3d
```
Validar el primer/último frame, los dos lados de cada corte, poses de impacto y transiciones. Escuchar las seis tomas y el mix, verificar palabras y acento mexicano, pausas, balance, ruido, recortes y sincronización. Verificar duración, resolución, FPS, códec, canales, pico de muestra y, si es posible, loudness integrado y true peak del archivo final; no confundir pico dBFS con dBTP. Usar film:review para hoja de contacto y candidatos a defectos. La aprobación artística de un preview no sustituye el render final.

## 8. Costes, seguridad y mantenimiento

- Priorizar cómputo local y conservar activos aprobados. No iniciar proveedores pagados, GitHub Actions, runners GPU, despliegues ni cambios de facturación sin autorización explícita. Descargas, almacenamiento, electricidad y hardware pueden tener costes; no prometer coste total cero.
- Los pesos y dependencias se descargan sólo cuando el propietario ejecuta el setup; registrar modelos, revisión, licencia, versión instalada y resultados. Los modos de inferencia deben usar pesos locales; evitar subidas de voz, guiones privados y secretos.
- No mergear esta rama ni eliminarla hasta validar el render nativo y autorizar integración. No cambiar otras producciones o backups. Para revisar una versión, usar el commit correspondiente en la bitácora.
- No distribuir modelos ni referencias de voz de terceros con el proyecto sin revisión de derechos. Guardar muestras originales, stems y manifiestos fuera de Git, en almacenamiento autorizado.
- Ante un nuevo agente o sesión: leer este manual, la bitácora del piloto y shot-plan/dialogue; recuperar la V2 aprobada mediante sus hashes; continuar con el primer bloqueo pendiente, no rediseñar desde cero.
