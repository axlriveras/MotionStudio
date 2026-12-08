# Remotion — Estudio organizado por marcas

Entorno limpio para producir videos con **Remotion, React y TypeScript**. Los proyectos se agrupan primero por **marca** y, dentro de cada marca, por **video o campaña**. La rama main conserva el registro vacío; esta rama experimental contiene exclusivamente el piloto solicitado de Character Studio.

## Marcas iniciales

| Marca | Identificador de carpeta |
| --- | --- |
| Nayarit en Punto | `nayarit-en-punto` |
| Axl Rivera | `axl-rivera` |
| Stay See | `stay-see` |

Se podrán incorporar más marcas creando nuevas carpetas con la misma convención, sin afectar proyectos existentes.

## Estructura

```text
src/
  Root.tsx                       # Registro de composiciones por marca
  index.ts
  brands/
    nayarit-en-punto/
      projects/
    axl-rivera/
      projects/
    stay-see/
      projects/
  shared/                        # Componentes React reutilizables

public/
  brands/
    nayarit-en-punto/
      identity/                   # Logos, gráficos de marca, fuentes con licencia
      projects/                   # Imágenes, clips y audios por proyecto
    axl-rivera/
      identity/
      projects/
    stay-see/
      identity/
      projects/
  shared/                        # Recursos audiovisuales comunes

docs/
  brands/
    nayarit-en-punto/
    axl-rivera/
    stay-see/

.agents/skills/                  # Skills Remotion instaladas
```

### Regla para cada video

Ejemplo: video llamado `historia-de-nayarit` para **Nayarit en Punto**:

- Código: `src/brands/nayarit-en-punto/projects/historia-de-nayarit/`
- Imágenes, video y audio: `public/brands/nayarit-en-punto/projects/historia-de-nayarit/`
- Guion, fuentes, créditos y derechos: `docs/brands/nayarit-en-punto/historia-de-nayarit.md`
- ID de composición único, con prefijo de marca (por ejemplo, `NEPHistoriaDeNayaritVertical`).
- Registrar cada composición en `src/Root.tsx` **solo** cuando exista y esté lista para revisión.

Las marcas pueden compartir componentes a través de `src/shared/`, pero sus recursos y campañas permanecen separados. Evitar almacenar imágenes o videos fuera de la marca correspondiente.

Cuando existan composiciones, **Remotion Studio también las agrupará por marca**, utilizando `<Folder name="Nayarit en Punto">`, `<Folder name="Axl Rivera">`, etc. en `src/Root.tsx`. Una marca sin videos todavía no aparecerá en Studio; sí será visible en el explorador de VS Code.

## Cómo iniciar

```bash
npm ci
npm run dev
```

Validación:

```bash
npm run typecheck
```

En esta rama Studio registra `ARCharacterStudioPilot` bajo Axl Rivera. `main` conserva el registro vacío.

## Cómo trabajar

1. Elegir la marca.
2. Crear una carpeta de proyecto dentro de esa marca.
3. Definir formato, duración, guion y recursos propios.
4. Crear una primera prueba corta y comprobar su resultado visual en Remotion Studio.
5. Desarrollar el resto de la producción solo después de validar la prueba.

No generar proyectos de muestra ni traer composiciones del historial sin solicitarlo.

## Respaldo histórico

Se conservan dos respaldos históricos, ajenos al desarrollo activo:

- `backup/remotion-completo-antes-de-limpieza-2026-11-12`: estado anterior a la limpieza.
- `backup/tigre-de-alica-antes-de-reiniciar`: estado del proyecto antes de reiniciarlo.

No restaurar, modificar ni borrar estas ramas sin autorización expresa. Consulta la [política de mantenimiento](docs/maintenance.md).

Las dependencias y las 13 Skills instaladas permanecen disponibles.

## Herramientas de producción

Consulta [el flujo audiovisual y los perfiles de entrega](docs/production.md). Los comandos `npm run doctor`, `npm test`, `npm run test:render`, `npm run render:social`, `npm run media:probe` y `npm run media:verify` permiten comprobar el entorno, renderizar y verificar archivos. FFmpeg y FFprobe se usan a través de Remotion; las extensiones de transiciones, desenfoque de movimiento, subtítulos y tipografía ya están incluidas en `npm ci`.

## Framework editorial

El [framework audiovisual editorial](docs/editorial-framework.md) permite crear producciones parametrizadas, gráficos, tipografía cinética, subtítulos, mapas, animaciones Lottie y mezcla de audio. Incluye comandos de validación y adaptadores opt-in de voz, transcripción y efectos. No contiene composiciones ni identidades de ejemplo.

La generación de narración y consulta de voces de ElevenLabs puede realizarse desde el workflow manual **ElevenLabs - Audio y voces**, con secreto de repositorio y selección dinámica de Voice ID. Consultar las instrucciones de [producción editorial](docs/editorial-framework.md).

## Documentación del estudio

| Documento | Propósito |
| --- | --- |
| [Índice y arquitectura](docs/README.md) | Mapa del sistema y decisiones técnicas |
| [Flujo de producción](docs/production.md) | Instalación, renderizado y control de calidad |
| [Framework editorial](docs/editorial-framework.md) | Componentes, contrato de escenas, audio y comandos |
| [Primera producción y operación de ElevenLabs](docs/first-production.md) | Procedimiento desde el guion hasta la entrega |
| [Mantenimiento y auditoría](docs/maintenance.md) | Ramas, historial, seguridad y verificaciones |

Estado de la base main: el estudio está preparado técnicamente y no tiene composiciones registradas. El propietario confirmó la suscripción Creator y la configuración del secreto de ElevenLabs. La conexión real y la calidad artística de una producción todavía deben comprobarse. No se requiere una API de OpenAI para dirigir la producción desde ChatGPT/Codex; Whisper por API es opcional.

## Character Studio y Voice Studio (rama experimental)

- [Manual técnico y operativo](docs/character-voice-studio.md): arquitectura 3D, actuación, cámara, TTS local, lip-sync, licencias, QA y costes.
- [Bitácora del piloto Luma y Nox](docs/brands/axl-rivera/character-studio-pilot.md): versiones, commits, planos, guion, paquete portátil Mac, hashes, pruebas y pendientes.

Estado: previsualización V2 de 12 s / 30 FPS aprobada; voces neuronales y render nativo pendientes. No se ha fusionado esta producción a main ni activado servicios pagados.
