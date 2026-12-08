# MotionStudio — Motion Bible v0.2

Estado: estándar inicial experimental; requiere revisión de renders. Complementa AGENTS.md y la identidad de cada marca. No sustituye aprobaciones, fuentes, derechos ni controles de costes.

## 1. Principio rector
El movimiento comunica. Antes de animar, resolver mensaje, composición estática, jerarquía, recorrido de mirada y tiempo de lectura. Un gesto principal por beat; los demás gestos lo apoyan. Evitar animar todo simultáneamente, rebotes gratuitos, estética de videojuego, plantillas repetitivas y partículas decorativas sin función.

## 2. Gramática visual
- Seleccionar paleta, contraste, tipografía, iluminación, textura y escala por producción. No imponer una identidad universal.
- Para el showcase experimental: negro carbón #141316, marfil #F1EEE7 y naranja #F45A3B. El naranja identifica acciones o énfasis, no rellena todos los elementos.
- Usar fondos limpios, luz localizada, textura discreta y espacios negativos. La tipografía es protagonista; evitar sombras, glow y degradados excesivos.
- En vertical 1080 × 1920, dejar como punto de partida 90 px laterales, 180 px superiores y 220 px inferiores; ajustar a la interfaz de publicación y al texto real.
- Variar escala, composición, materia y contraste entre planos conservando continuidad.

## 3. Ritmo y física
Todos los valores de tiempo de esta sección son orientativos para 30 FPS. Convertir segundos una vez y trabajar con frames enteros.
| Gesto | Duración orientativa | Intención |
| --- | --- | --- |
| Acento/corte | 2–5 frames | énfasis |
| Revelado tipográfico | 12–20 frames | aparición legible |
| Stagger semántico | 3–6 frames | jerarquía |
| Transición por máscara | 12–20 frames | continuidad espacial |
| Hold de titular | 30–60+ frames | lectura, ajustar a la longitud |
| Giro/parallax | 45–120 frames | profundidad |
Usar ease-out cúbico o curvas suaves para entrar, ease-in para salir y ease-in-out para desplazamientos continuos. Spring solo cuando exista una metáfora de masa, elasticidad o impacto; amortiguar el overshoot. Las entradas y salidas no tienen que ser simétricas. No usar timers, CSS keyframes, relojes del sistema ni aleatoriedad no sembrada.

## 4. Vocabulario de producción
- Tipografía cinética: máscara por línea o grupo semántico; posiciones estables durante lectura. Una sola palabra de énfasis cuando el mensaje lo permita.
- Geometría y física: curvas analíticas o springs; registrar poses, contactos y continuidad antes del render. No confundir deformación de CSS con morph real de paths.
- Transiciones: corte, match cut, wipe y morph justificado; declarar solapamientos y preservar la posición del elemento ancla.
- 3D: reutilizar ThreeStage/Turntable en src/shared/cinematic; cámara y materiales deterministas. Modelar únicamente lo que aporta profundidad real.
- VFX: usar textura, luz o desenfoque motivados; verificar coste por frame. Para motion blur real usar la extensión oficial ya instalada después de comprobar su API y render.
- Sonido: alinear acentos a cortes y voz; sin música ni efectos sin derechos o autorización.

## 5. Implementación
- Reutilizar src/shared/editorial y src/shared/cinematic. Introducir src/shared/motion únicamente para primitivas nuevas con contrato pequeño y reuso real.
- Las primitivas reciben frame local, inicio y duración explícitos. Clampear opacidades y progresos; documentar unidades. Evitar dependencia en el frame anterior.
- Mantener las dependencias fijadas y evitar instalaciones nuevas si existe una solución nativa.
- Los shaders y gráficos 3D se validan en el renderer real. No declarar motion blur, física o shaders implementados si solo están en el storyboard.

## 6. Protocolo de calidad
1. Diseñar el keyframe de mayor jerarquía.
2. Construir una prueba breve independiente de producciones aprobadas.
3. Revisar fotogramas de entrada, acento, hold, salida y ambos lados de cada corte. Reproducir un tramo corto para detectar flicker o jerks.
4. Verificar safe zones, clipping, contraste, ortografía, ritmo, continuidad, textura y costuras.
5. Registrar hallazgos con escena/frame y evidencia. No avanzar una escena aprobada sin motivo ni dar por aprobado código no renderizado.
6. Ejecutar typecheck, pruebas aplicables y revisión visual con el entorno local antes de integración.

## 7. Seguridad y costes
No generar llamadas de pago, CI adicional, publicación ni render remoto automáticamente. Mantener renders en out/ local, fuera de Git. Preservar main y producciones existentes. Consultar AGENTS.md y docs/production.md.

## 8. Alcance v0.2
Primitivas iniciales: timing y MaskedLine. Prueba de tipografía cinética: AxlRiveraMotionBiblePilot. La composición completa AxlRiveraMotionStudioShowcase integra seis escenas, física analítica, estelas de subframes, ThreeStage, GLSL, gráficos editoriales y audio original. Incluye un modo proxy SVG para revisión sin WebGL. Las estelas son una aproximación analítica al motion blur, no el efecto oficial. El render nativo y la aceptación visual permanecen pendientes. Estado de implementación y pruebas: docs/brands/axl-rivera/motionstudio-showcase.md.
