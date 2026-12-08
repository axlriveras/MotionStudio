# MotionStudio Showcase

Marca de trabajo: Axl Rivera, elegida provisionalmente porque es una demostración del estudio y AGENTS.md requiere una marca. No se usa un logotipo inventado. La referencia aportada por el usuario es vertical (512 × 910, 30 FPS, 40.3 s), con paleta negro/marfil/naranja, jerarquía editorial, objetos aislados y máscaras; se utiliza como inspiración, no se copia su marca ni se redistribuye el clip.

## Formato
Vertical 1080 × 1920, 30 FPS, objetivo de 900 frames (30 s). Primera prueba: 150 frames (5 s). Sin audio en la prueba inicial. Diseño sonoro original o autorizado en fase posterior. El formato vertical y la marca son decisiones de trabajo, revisables.

| Escena | Intervalo global [inicio, fin) | Objetivo visual | Estado |
| --- | --- | --- | --- |
| S01 | 0–150 | Tipografía cinética: máscara, contraste carbón/marfil, gesto principal | Código inicial; render pendiente |
| S02 | 150–300 | Forma naranja: anticipación, deformación, contacto, inercia | Planificada |
| S03 | 300–450 | Escultura geométrica 3D: giro, luz lateral y profundidad | Planificada |
| S04 | 450–600 | Material procedural: textura y VFX motivados | Planificada |
| S05 | 600–750 | Motion editorial: gráficos ilustrativos sin cifras inventadas | Planificada |
| S06 | 750–900 | Cierre: integración de tipografía, geometría y luz | Planificada |

## Primera prueba
ID: AxlRiveraMotionBiblePilot. 1080 × 1920, 30 FPS, 150 frames. Frame 0: fondo oscuro y metadatos; 9–42: máscara de titular; 43–74: lectura; 75–93: wipe a marfil; 82–122: revelado del segundo mensaje; 123–149: hold. Textos originales. No se declara motion blur real ni física 3D en esta escena.

Revisión pendiente:
- npm run typecheck
- npm run compositions
- npm run still -- AxlRiveraMotionBiblePilot out/motion-bible/frame-036.png --frame=36
- Revisar también 0, 48, 74, 75, 84, 93, 122 y 149.
- npm run render -- AxlRiveraMotionBiblePilot out/motion-bible/pilot.mp4
- Reproducir en Studio y revisar clipping, ritmo, bordes de máscara, contraste, safe zones y calidad de textura.
- Si la primera escena se aprueba, implementar S02–S06 usando los módulos compartidos existentes y las skills específicas.

No se ha instalado ninguna dependencia ni lanzado CI por esta implementación. No hay render validado. No se altera ninguna producción anterior.
