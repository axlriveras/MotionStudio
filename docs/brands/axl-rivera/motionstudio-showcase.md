# MotionStudio Showcase — 30 segundos

Marca: Axl Rivera (provisional). Formato vertical 1080 × 1920, 30 FPS, 900 frames. Referencia visual del usuario: video de 40,3 segundos, 512 × 910, 30 FPS; alternancia carbón/marfil, naranja, tipografía y formas aisladas. No se reutilizan imágenes, marca ni sonido del video.

## Montaje [inicio, fin)
| Escena | Frames | Acción | Estado |
| --- | --- | --- | --- |
| S01 | 0–150 | Tipografía, revelados, wipe de carbón a marfil | Implementada |
| S02 | 150–300 | Tres arcos balísticos analíticos, squash y estela multisample | Implementada |
| S03 | 300–450 | Escultura toroidal con ThreeStage, luces laterales y giro | Implementada; proxy SVG opcional |
| S04 | 450–600 | Disco procedural GLSL, fase determinista y textura | Implementada; proxy SVG opcional |
| S05 | 600–750 | Diagrama editorial IDEA → DISEÑO → MOTION | Implementada |
| S06 | 750–900 | Símbolo abstracto y cierre tipográfico | Implementada |

La composición de 5 s original permanece intacta. La nueva composición se registra por separado. Todos los intervalos son exclusivos al final; no hay solapamientos ni material externo.

## Diseño sonoro
WAV original sintetizado, mono PCM16 16 kHz, 30 s. No usa IA externa, samples ni música de terceros. Generador reproducible scripts/motion-showcase-audio.mjs. Lecho tonal, pulso, acentos en revelados y transiciones de escena a 5/10/15/20/25 s. Pico digital estimado antes de ganancia: por debajo de 0 dBFS; verificar la mezcla final.

## Verificación
ID AxlRiveraMotionStudioShowcase. native3D=true por defecto; native3D=false sustituye solo los dos objetos WebGL por proxies SVG deterministas. Los proxies no demuestran que WebGL o GLSL compilen.
- npm run typecheck
- npm run compositions
- npm run still -- AxlRiveraMotionStudioShowcase out/motion-showcase/s03.png --frame=375 --gl=angle
- npm run still -- AxlRiveraMotionStudioShowcase out/motion-showcase/s04.png --frame=525 --gl=angle
- npm run render:social -- AxlRiveraMotionStudioShowcase out/motion-showcase/showcase.mp4 --gl=angle
- npm run media:verify -- out/motion-showcase/showcase.mp4 vertical --require-audio
- Revisar los límites 149/150, 299/300, 449/450, 599/600 y 749/750, además de extremos y acentos.

Estado de entrega: código completo; ejecución nativa y control visual de Three.js/GLSL pendientes hasta disponer de dependencias y navegador del proyecto. No ejecutar GitHub Actions ni proveedores pagos para completar sin autorización.

## Revisión independiente
La revisión del proxy SVG completo de 900 fotogramas detectó dos defectos menores: deformación de la pelota en reposo y trazado prematuro del diagrama en el rasterizador alternativo. Ambos se corrigieron en el código; se añadió una prueba reproducible de determinismo, contactos, trazado y selección del modo 3D. El shader evita atan(0,0). La ruta nativa Remotion/Three.js requiere comprobación independiente: el entorno de revisión no pudo resolver GitHub ni recuperar dependencias npm. No se usa CI remoto para suplir esta limitación. No se versionan videos exportados.
