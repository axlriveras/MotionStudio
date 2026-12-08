# Character Studio — piloto 01

## Alcance

Prueba experimental solicitada de animación de personajes para MotionStudio, bajo la marca Axl Rivera (decisión provisional de organización). ID: `ARCharacterStudioPilot`. Vertical 1080×1920, 30 FPS, 450 frames (15 s). Rama independiente. Inspiración visual: referencia de video compartida por el usuario; no se incluyen fotogramas, personajes, logotipos, audio ni recursos de terceros de dicha referencia. Luma y Nox son diseños originales procedurales.

## Dirección visual

Oficina nocturna, lluvia ante una ventana, escritorio cálido, monitor con código abstracto, paleta índigo y ámbar, luz lateral cálida y contraluz azul. Personajes 3D estilizados con bordes oscuros, sombreado toon, expresiones y poses articuladas, cámara espacial y grano sutil. El subtitulado utiliza texto original de prueba. No es una recreación exacta de la técnica del video de referencia.

## Plan de planos

Ver `src/brands/axl-rivera/projects/character-studio-pilot/shot-plan.json`. Cinco planos continuos, cortes en 75, 165, 255 y 360. Animación determinista basada en frame; la lluvia y las luces usan semillas fijas. Boca aproximada a los intervalos de diálogo, no lip-sync con fonemas ni voz real.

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
npm run still -- ARCharacterStudioPilot out/character-studio/frame-215.png --frame=215 --gl=angle
npm run still -- ARCharacterStudioPilot out/character-studio/frame-390.png --frame=390 --gl=angle
npm run render:social -- ARCharacterStudioPilot out/character-studio/pilot.mp4 --gl=angle
npm run media:verify -- out/character-studio/pilot.mp4 vertical
```

Revisar inicio, fin, los cuatro cortes, encuadre, sombras de contacto, orientación de ojos, articulaciones y legibilidad. No se considera visualmente aprobado hasta inspeccionar render real. El piloto no contiene pista de audio; el siguiente hito después de aprobar la imagen es voz original y sincronización fonética, sin llamadas pagadas automáticas.
