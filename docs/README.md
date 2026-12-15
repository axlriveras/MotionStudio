# Manual del estudio audiovisual Remotion

Última revisión de arquitectura: 2026-12-15.

## Punto de entrada

Remotion es el motor de composición y render, no un generador autónomo de escenas. ChatGPT/Codex puede dirigir la investigación, el guion, el storyboard y el desarrollo de componentes en una conversación; no se requiere una API de OpenAI para esa modalidad. Las llamadas programáticas a modelos externos son opt-in y se gestionan fuera del render.

```text
Dirección creativa (ChatGPT/Codex)
  -> Guion, storyboard, ilustraciones y fuentes verificadas
  -> Audio (ElevenLabs, grabaciones o recursos autorizados)
  -> Manifiesto JSON / componentes React por proyecto
  -> Framework editorial + recursos por marca
  -> Remotion Studio, fotogramas y pruebas cortas
  -> Remotion render + FFmpeg / FFprobe
  -> MP4 revisado y entrega
```

## Componentes y responsabilidades

| Capa | Archivos principales | Capacidad |
| --- | --- | --- |
| Entorno | .nvmrc, package.json, package-lock.json, .devcontainer/ | Node 22, React, TypeScript y dependencias reproducibles |
| Registro | scripts/active-studio.mjs, register.tsx por producción | Catálogo efímero de ramas activas, agrupado por marca y proyecto |
| Contrato | src/shared/editorial/schema.ts | Validación Zod, tiempos, rutas y créditos |
| Diseño | themes.ts, motion.tsx, typography.tsx | Temas, texturas, partículas, trazados y tipografía |
| Gráficos | graphics.tsx | Contadores, gráficas, indicadores, diagramas, cronologías y mapas |
| Escenas | EditorialVideo.tsx, LottieAsset.tsx | Once tipos de escenas, cambios de tema y transiciones |
| Audio | audio.tsx, scripts/audio-providers.mjs, scripts/audio.mjs | Mezcla y adaptadores de voz, transcripción y SFX |
| Sonido local | scripts/local-sfx.mjs | Cinco efectos WAV sintetizados sin API |
| Automatización de voz | .github/workflows/elevenlabs.yml, scripts/elevenlabs-actions.mjs | Consulta de voces y generación manual autorizada |
| Producción | scripts/project.mjs, scripts/studio.mjs, scripts/media-checks.mjs | Validación, plan de montaje y verificación técnica |
| Calidad | .github/workflows/ci.yml, scripts/*.test.mjs, scripts/editorial-smoke.mjs | Pruebas unitarias, render técnico y render integral |

Los módulos TSX/TS sin ruta completa de la tabla se encuentran en `src/shared/editorial/`. El repositorio incluye 28 Skills en `.agents/skills/`: 15 audiovisuales y 13 de Remotion ( best-practices, captions, create, docs, interactivity, license, maps, markup, multimedia, render, saas, studio y upgrade). Consultar la pertinente antes de desarrollar; mantenerlas alineadas al actualizar Remotion.

## Decisiones de arquitectura

- Remotion y extensiones oficiales a 4.0.549; React y React DOM 19.3.1; Node 22 y TypeScript ~5.9.3. Las versiones exactas resueltas están en package-lock.json.
- FFmpeg/FFprobe suministrados por Remotion; sin instalación independiente para el flujo ordinario.
- SVG/CSS/React para gráficos base; no se necesita D3 para los componentes implementados.
- El framework es una biblioteca reutilizable, no una plantilla estética universal: cada marca conserva su dirección visual y activos.
- No hay API de OpenAI obligatoria. Para grabaciones, preferir la transcripción del complemento oficial de ElevenLabs en ChatGPT, con material y créditos autorizados; importar las palabras verificadas. Para narración, conservar la integración de voz existente. Whisper por API queda como opción explícita, no como requisito.
- No añadir servidores de coordinación, Firebase, Cloudflare ni colas propias para transcribir. No mezclar MotionStudio con Boreli/Nimbo ni sus credenciales.
- No se programan llamadas de pago dentro de CI ni del render. La síntesis en Actions requiere confirmación manual.

## Guías

- [Producción y exportación](production.md).
- [Framework editorial y manifiesto](editorial-framework.md).
- [Operación de ElevenLabs y primera producción](first-production.md).
- [Studio de producciones activas y Codespaces](active-studio.md).
- [Mantenimiento, ramas y evidencias](maintenance.md).
- [Nayarit en Punto](brands/nayarit-en-punto/README.md), [Axl Rivera](brands/axl-rivera/README.md) y [Stay See](brands/stay-see/README.md).

main conserva únicamente el motor. Cada producción se trabaja en `production/<marca>/<proyecto>`; Studio carga los proyectos confirmados desde main sin cambiar de rama. Las entregas se guardan fuera de Git y se cierran las ramas con autorización. Los renders de prueba no se registran en Studio; los fotogramas de CI tienen una retención de un día. La integración manual de audio conserva sus resultados tres días.
