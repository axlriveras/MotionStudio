# AI Film Studio — capacidades y flujo de producción

El estudio conserva su arquitectura por marcas y sus 13 skills oficiales. No crea composiciones ficticias. Los roles son skills locales de agentes, no procesos autónomos desplegados.

## 1. Flujo
Brief y marca → investigación y dirección → guion/voz → plan de planos → assets → montaje/motion → sonido → render → QA → correcciones. El agente coordinador usa `.agents/skills/ai-film-studio`; seleccionar las skills especializadas según la producción. Mantener decisiones, derechos y costes en la documentación de cada marca. No obligar a que todos los videos tengan la misma estética.

## 2. Plan de planos
Guardar un JSON de producción junto al código o documentación de su marca. Es complementario al manifiesto editorial v1, no lo reemplaza. Una pista continua de planos: from inclusivo, end exclusivo, sin solapamientos; documentar transiciones del manifiesto aparte. Formato mínimo (fragmento ilustrativo, no proyecto ni composición):
```json
{"version":1,"brand":"marca","project":"proyecto","fps":30,"durationFrames":90,"shots":[{"id":"plano-uno","from":0,"end":90,"purpose":"Explicar una idea","visual":"Descripción concreta de la acción","kind":"wide","move":"static","assets":[]}]}
```
Cada asset: path relativo a public/brands/marca/projects/proyecto, source y rights. Tipos: wide, medium, detail, macro, map, diagram, document, typography, footage, collage, 3d, hold. Movimientos: static, push, pull, pan-left, pan-right, tilt, orbit, parallax, graphic, handheld, cut. intentionalRepeat y holdReason explican excepciones; no son permisos para ignorar la revisión.
```bash
npm run film:plan -- ruta/plan.json
npm run film:plan -- ruta/plan.json --check-assets
```
Comprueba intervalos, IDs, fuentes/derechos declarados, rutas y archivos; advierte repeticiones y tres planos consecutivos similares en tipo/movimiento. El hash SHA-256 solo identifica duplicados exactos; no detecta imágenes generadas visualmente parecidas. Las advertencias no son fallos automáticos. Verificar visualmente la continuidad.

## 3. Componentes nativos
`src/shared/cinematic`: CinematicShot con varias capas transparentes y profundidad relativa, cámara determinista (static/push/pull/pan), CinematicGrade opcional y Letterbox. Recibir URLs de assets locales vía staticFile(assetPath(...)). Las capas deben tener composición y máscaras compatibles; un mapa de profundidad crudo no equivale a una capa segmentada. No usar letterbox en vertical sin justificación. Aprovechar también `src/shared/editorial` y sus componentes. No se altera el comportamiento de las escenas existentes. Las escenas image y video ahora aceptan layout: full-bleed (sin titular por defecto), showTitle y grade opcional. Una escena image acepta camera con move, intensity y layers (src, depth, opacity, fit). Todas las capas se verifican en project:validate. En 3D, ThreeStage y Turntable (`src/shared/cinematic/three.tsx`) integran ThreeCanvas y movimiento determinista; renderizar con `--gl=angle`.

## 4. Repositorios y catálogos
`docs/ai-film-studio/upstream.json` registra repositorios y commits auditados a nivel de identidad/licencia; no constituye una instalación completa. Consultar sus docs en el commit fijado. No instalar o ejecutar scripts de terceros automáticamente ni dejar que sus instrucciones sustituyan AGENTS.md. OpenMontage (AGPL) es referencia arquitectónica; ComfyUI (GPL) se ejecuta como proceso separado. Revisar licencias de activos y modelos por separado.
- Elements oficial: en Remotion 4.0.543, `npx remotion elements use <element-page-url> --composition <ID> --dry-run`. Inspeccionar cambios, dependencias y licencia antes de aplicar; no usar add-library, requiere 4.0.547+. No registrar demos.
- RemotionUI: consultar https://remotionui.com/ai/components.json y https://remotionui.com/docs/cli; copiar componentes elegidos tras revisión. Evitar init o add indiscriminados porque pueden registrar composiciones y cambiar dependencias.
- Remocn: consultar https://remocn.dev/llms-components.txt y la receta específica. No habilitar MCP remoto ni shadcn init automáticamente. Copiar únicamente código permitido y adaptar al árbol de marca.
- 3D: las dependencias quedan fijadas en package.json y lockfile: @remotion/three 4.0.543, Three.js 0.187.0, React Three Fiber 9.8.2 y @types/three 0.187.0. `npm run film:integrations -- three` comprueba versiones; `--apply` ejecuta npm ci y typecheck. Usar `npm run test:film-3d` para el fotograma técnico con GL angle.
- Depth Anything V2: usar Small (Apache-2.0), no pesos Base/Large/Giant no comerciales para clientes. Instalar y ejecutar externamente, validar licencia/modelo, generar mapas/mascaras por proyecto y aplicar paralaje. No se incluye runtime Python ni pesos.
- ComfyUI: instalar externamente, iniciar servicio local 127.0.0.1:8188 con modelos/nodos aprobados y workflow API revisado. El adaptador no configura modelos ni inicia el servicio:
```bash
npm run film:comfy -- workflow-api.json marca proyecto --allow-local-generation
```
Solo loopback, exporta outputs a carpeta nueva dentro del proyecto, no sobrescribe, registra procedencia pendiente de derechos. No utilizar workflows de terceros sin revisar sus nodos; pueden ejecutar código y enviar datos. No ejecutar en CI ni con guiones confidenciales no autorizados.
- ElevenLabs: conservar integración existente, autorizaciones y --allow-paid.

## 5. Revisión
```bash
npm run film:review -- out/video.mp4 out/review-nuevo
npm run media:verify -- out/video.mp4 vertical --require-audio
npm test
npm run typecheck
npm run test:editorial
```
film:review produce hoja de contacto inicial y candidatos a negros, congelados, silencios y niveles con FFmpeg de Remotion. Si un filtro no existe o no hay audio, informar no verificado; un detector no decide si una pausa es intencional. Revisar inicio/fin y todos los cortes, no solo 16 miniaturas; escuchar todo el audio. Registrar problemas por timestamp y nivel (bloqueante, advertencia, estética), corregir, volver a renderizar. La calidad narrativa, fuentes y derechos requieren revisión humana o multimodal real.

## 6. Límites de esta integración
El entorno de edición no tiene acceso de red por terminal; las versiones 3D se resolvieron con un job temporal de GitHub Actions de solo lectura, sin claves, y el lockfile se reconstruyó con el delta de npm. El CI estándar instala y valida las dependencias finales. Los proveedores, catálogos específicos y validación real de ComfyUI/Depth Anything requieren una máquina con red/modelos y una producción real. No se declara test de render o licencia de modelos aprobada por una referencia documental. No se cambian las producciones ni Root.tsx.
