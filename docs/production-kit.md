# Producción coordinada y revisión por lotes

Rama experimental de I+D; no modifica Panem, su composición, su línea de tiempo ni sus workflows. No añade dependencias o servicios. ChatGPT dirige investigación, guion, arte, composición y revisión; ElevenLabs sigue siendo el proveedor de audio, con autorización previa de costes. No requiere una clave de OpenAI ni sustituye ChatGPT por un modelo de API.

## Referencias y selección

Revisión de capacidades documentadas el 6 de diciembre de 2026 (no se importó código de terceros ni se ejecutaron esos proyectos).

| Referencia | Patrón aprovechado | Decisión |
| --- | --- | --- |
| [OpenMontage](https://github.com/OpenMontageInc/OpenMontage) (AGPL-3.0) | Lista de revisión, trazabilidad, plan antes de generar | Implementación propia; no copiar código ni integrar sus proveedores |
| [Remotion Superpowers](https://github.com/DojoCodingLabs/remotion-superpowers) (MIT) | Ciclo render/revisión/corrección | Usar fotogramas de Remotion y evaluación en ChatGPT; no TwelveLabs ni Replicate |
| [OpenReels](https://github.com/tsensei/OpenReels) | Variedad de planos, advertencias, planificación por escena | Advertencias orientativas, no reglas estéticas obligatorias; sin Gemini ni otros LLM |
| [Video Factory](https://github.com/NesDevr/video-factory) | Checkpoints, dependencias, reintentos y evidencias | Registro JSON persistente, trabajo paralelo explícito, sin orquestador de API |
| [Vanta](https://github.com/itsjwill/vanta) | Flujo local de recursos | Inventario por SHA-256; no instalar modelos locales ni servicios GPU |
| [Remotion Agent Skills](https://github.com/remotion-dev/skills) | Render de frames en un lote | Reutilizar las Skills 4.0.543 ya instaladas y el navegador incluido |

Los patrones se implementan desde cero. No se audita la compatibilidad de cada licencia o modelo de terceros porque no se reutilizan sus fuentes, assets ni dependencias.

## Comandos

Desde la raíz del repositorio, Node 22 y npm ci. El kit acepta un manifiesto editorial v1 válido (schema existente) o un documental con fps, openingFrames, durationInFrames y shots [{id, from, duration, path?, layout?}]. El formato documental exige cobertura contigua; los solapamientos del manifiesto editorial sí se respetan. En un documental los recursos de apertura y audio no están inventariados por shots: comprobarlos aparte.

```bash
npm run production:kit -- inspect path/to/manifest.json
npm run production:kit -- plan path/to/manifest.json out/project/ledger.json
npm run production:kit -- status out/project/ledger.json path/to/manifest.json
npm run production:kit -- claim out/project/ledger.json path/to/manifest.json 'asset:artwork/a.jpg' visual
npm run production:kit -- complete out/project/ledger.json path/to/manifest.json 'asset:artwork/a.jpg' visual public/brands/brand/projects/project/artwork/a.jpg
npm run production:kit -- fail out/project/ledger.json path/to/manifest.json audio sound "permisos pendientes"
npm run production:kit -- retry out/project/ledger.json path/to/manifest.json audio sound
npm run production:kit -- audit path/to/manifest.json public/brands/brand/projects/project
npm run production:kit -- frames path/to/manifest.json quick
npm run production:kit -- frames path/to/manifest.json cuts
npm run production:kit -- render-review path/to/manifest.json CompositionId out/project/review-01 quick
```

Sustituir rutas, ID, tareas y responsables por valores reales. La última operación requiere una composición registrada, recursos y navegador. Para Panem, que bloquea candidatos incompletos, pasar un JSON de props aprobado que incluya preview=true como argumento final. No activar síntesis ni llamadas pagadas durante el render. El comando únicamente produce PNG al 50 % y evidencia de renderizado, no aprobación visual ni video final.

## Coordinación

- El registro genera una tarea por recurso único, audio, composición y revisión por escena, montaje y revisión final. Los recursos y el audio pueden prepararse independientemente; una composición espera sus recursos. El montaje espera todos los recursos, audio y revisiones.
- Trabajar solo en tareas ready. claim asigna propietario e incrementa intentos. complete exige un archivo no vacío y registra su SHA-256. fail conserva motivo; retry es explícito. No reintentar ElevenLabs automáticamente; los cargos pueden haberse producido aun si falló la petición.
- El bloqueo de archivo es exclusivo en un mismo filesystem; no es un coordinador distribuido. Si termina un proceso abruptamente, comprobar que no sigue activo antes de retirar el .lock. Cada ejecución que modifica el registro comprueba la huella de la línea de tiempo. Una fuente distinta exige registro nuevo y revalidación de evidencias.
- Para varios chats o checkouts, acordar una sola fuente de estado versionada en la carpeta documental del proyecto y un responsable de integrarla; trabajar con ramas de escena separadas y revisar commits antes de reasignar. No asumir que los chats se sincronizan por sí mismos. out/ es efímero y no se sincroniza por Git. No versionar secretos, props sensibles ni renders finales.
- Una huella demuestra identidad del archivo, no calidad, derechos, ni correspondencia semántica con una tarea. La aprobación editorial debe documentar observaciones reales. No marcar activos planeados como creados.

## Calidad y coste

audit detecta rutas ausentes, vacías o fuera de su raíz y agrupa contenido idéntico por SHA-256. inspect señala planos largos y repetición de layouts/recursos; son alertas editoriales, no errores. quick muestrea centro de cada escena y extremos de video; cuts agrega fronteras. Renderizar el lote en una sola invocación evita inicializar el bundle por fotograma. Revisar contraste, continuidad, tipografía, safe zones, recursos definitivos y ritmo en ChatGPT; registrar hallazgos por frame y repetir solo las pruebas necesarias. El kit no analiza visualmente las imágenes por sí solo y no valida audio, LUFS, derechos o MP4; complementar con media:verify, escucha, render y revisión completos. No se estima ahorro sin medición real.

El kit no inicia trabajos remotos, no instala proveedores y no llama ElevenLabs ni ChatGPT API. Conserva las políticas existentes de créditos. No cambia CI ni scripts de Panem; su suite de pruebas usa datos sintéticos y archivos temporales, recogidos por npm test. Integración a main o Panem solo tras revisión de CI y coordinación explícita.
