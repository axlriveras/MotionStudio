# Convenciones para el agente — Remotion

## Regla principal
**Cada nuevo proyecto debe pertenecer a una marca.** El estudio base no registra demos; conservar las composiciones reales solicitadas en sus ramas de producción. No restaurar plantillas antiguas ni crear demos sin permiso.

## Marcas actuales
- **Nayarit en Punto** → `nayarit-en-punto`
- **Axl Rivera** → `axl-rivera`
- **Stay See** → `stay-see`

Nuevas marcas: nombres de carpeta en minúsculas, sin acentos, separados por guiones.

## Ubicaciones obligatorias
- Código del video: `src/brands/<brand-slug>/projects/<project-slug>/`
- Recursos multimedia del video: `public/brands/<brand-slug>/projects/<project-slug>/`
- Logotipos y recursos reutilizables propios de una marca: `public/brands/<brand-slug>/identity/`
- Guiones y documentación: `docs/brands/<brand-slug>/<project-slug>.md`
- Componentes compartidos entre varias marcas: `src/shared/`
- Recursos verdaderamente globales: `public/shared/`
- Registro de composiciones: `src/Root.tsx`, inicialmente vacío

No poner materiales de una marca en la carpeta de otra. Dar a cada composición un ID distinto con prefijo representativo de su marca.

En `src/Root.tsx` **agrupar las composiciones por marca** con `<Folder name="Nombre de marca">` y mantener cada proyecto dentro de la carpeta de su marca. No crear composiciones ficticias solo para mostrar carpetas vacías en Studio.

## Proceso antes de desarrollar
1. Elegir marca y nombrar el proyecto.
2. Consultar la Skill de Remotion pertinente.
3. Crear únicamente la composición solicitada; una prueba breve antes de desarrollar un largo.
4. Abrir y revisar Remotion Studio. **No basta con compilar; validar imágenes renderizadas o el resultado visual real.**
5. No inventar ni sustituir logotipos, rostros, documentos, música o material de terceros sin autorización.
6. Mantener TypeScript, React, Remotion y versiones relacionadas compatibles.
7. No subir secretos ni renders finales al historial de Git.
8. Mantener la copia histórica de la limpieza sin modificarla.

## Comandos
- `npm run dev`
- `npm run typecheck`
- `npm run compositions` (solo cuando existan composiciones)

## Producción y control de calidad
- Consultar `docs/production.md` antes de renderizar o convertir medios.
- Usar primero los binarios de FFmpeg/FFprobe de Remotion; no instalar otro FFmpeg sin necesidad concreta.
- Mantener las versiones de todas las dependencias directas Remotion fijadas e iguales. Al instalar extensiones, actualizar y confirmar `package.json` y `package-lock.json` juntos.
- Ejecutar `npm run doctor`, `npm test` y `npm run typecheck`; cuando proceda, `npm run test:render` y una revisión visual de la producción real. La prueba técnica temporal no se registra en Studio ni constituye un proyecto de ejemplo.
- Validar el archivo final mediante el perfil correspondiente con `npm run media:verify`; comprobar audio y contenido visual aparte. No guardar renders finales ni credenciales en Git.

## Framework editorial asistido por IA
- Consultar `docs/editorial-framework.md` y las Skills pertinentes. Usar `src/shared/editorial` para acelerar escenas; no imponer una plantilla visual a toda marca.
- Investigar y verificar hechos, documentar derechos y fuentes, preparar guion y storyboard, obtener voz y validar tiempos antes de animar. No inventar recursos ni identidades.
- Validar manifiestos con `npm run project:validate`. Revisar fotogramas y audio reales, no solo tests o metadatos.
- Las llamadas de IA externas requieren autorización de costes y materiales, credenciales por entorno y `--allow-paid`. Nunca llamar proveedores de pago durante CI o render. Mantener datos de cada marca en su carpeta.
- Ejecutar `npm test`, `npm run typecheck` y `npm run test:editorial` al modificar el framework. Las pruebas sintéticas son efímeras y no aparecen en Studio.

- Para ElevenLabs en GitHub Actions, usar el workflow manual `elevenlabs.yml` desde main. Consultar voces en modo lectura; obtener autorización explícita por generación y no incluir claves o guiones confidenciales en inputs/logs. Descargar los artefactos y comprobar su contenido antes de añadirlos al proyecto; nunca hacer llamadas pagadas en CI.

## Mantenimiento y entrega
- Leer `docs/README.md`, `docs/maintenance.md` y `docs/first-production.md` antes de iniciar una producción o tarea de mantenimiento.
- Trabajar sobre main actualizado; para cambios de código, crear una rama de alcance específico, validar con CI y fusionar mediante PR. Revisar las ramas fusionadas y retirar solo las que no tengan trabajo exclusivo ni PR abiertos. En squash merge, verificar el contenido de los commits, no solo la ancestralidad.
- Conservar main y las dos ramas backup indicadas en `docs/maintenance.md`; no restaurar ni borrar respaldos sin autorización específica.
- Tras cambiar arquitectura, dependencias, comandos o integraciones, actualizar su documentación y registrar resultados de pruebas y límites conocidos. Distinguir pruebas simuladas, renders técnicos y validación real de proveedores. Conservar el registro de composiciones reales solicitadas; no añadir demos.
- No activar automáticamente servicios de pago; leer la política de créditos de la producción y obtener autorización. Nunca acceder a un secreto para verificarlo mediante impresión ni conservarlo en archivos de proyecto.

## Continuidad entre conversaciones
- Antes de retomar trabajo en una producción, leer `docs/continuidad.md` si está presente, el documento del proyecto y las Skills pertinentes. Comprobar el estado actual de Git, PR y CI; los SHA y artefactos documentados son puntos de control.
- Tras cada avance relevante y antes de cambiar de conversación, actualizar `docs/continuidad.md` con decisiones aprobadas, evidencia, rutas, pendientes y bloqueos. No pedir de nuevo información ya documentada, regenerar recursos aprobados ni repetir configuraciones. No afirmar que algo está aprobado artísticamente solo por pasar CI.

- Decisión del propietario: continuar en ChatGPT y GitHub Actions; no transferir tareas a Codex salvo solicitud explícita posterior. Si una operación no puede realizarse mediante la conexión al repo, explicar el bloqueo concreto y proponer la acción mínima. Evitar rerenders o síntesis innecesarios.

## Revisión nativa Panem V6
- Para esta producción leer docs/ai-film-studio.md y las skills creative-director, visual-storytelling, storyboard-director, advanced-motion-design y visual-quality-control. Conservar apertura, voces y línea de tiempo aprobadas; no fusionar Panem a main ni publicar referencias promocionales sin permiso.
- ARPanemDocumentalV6 es una revisión independiente, nativa y no candidata. Las referencias promocionales solo se admiten en revisión local explícita; nunca se incluyen en CI público. No suplir fotografías inexistentes con recreaciones genéricas presentadas como material final.
