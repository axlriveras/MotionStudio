# Remotion — Estudio organizado por marcas

Entorno limpio para producir videos con **Remotion, React y TypeScript**. Los proyectos se agrupan primero por **marca** y, dentro de cada marca, por **video o campaña**. No hay composiciones de ejemplo ni videos cargados.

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
  Root.tsx                       # Registro de composiciones (vacío por ahora)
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

Actualmente Studio **no registra composiciones**; es intencional, porque estamos empezando desde cero. `npm run compositions` se utiliza cuando ya hay composiciones registradas.

## Cómo trabajar

1. Elegir la marca.
2. Crear una carpeta de proyecto dentro de esa marca.
3. Definir formato, duración, guion y recursos propios.
4. Crear una primera prueba corta y comprobar su resultado visual en Remotion Studio.
5. Desarrollar el resto de la producción solo después de validar la prueba.

No generar proyectos de muestra ni traer composiciones del historial sin solicitarlo.

## Estudio limpio

`main` es la única rama permanente; el registro de composiciones y las carpetas de proyectos se mantienen vacíos entre producciones. Las ramas antiguas, incluidos los dos respaldos históricos, se retiraron en la limpieza del 15 de diciembre de 2026. No recrearlas ni importar producciones anteriores sin autorización. Trabajar en ramas temporales y retirarlas al terminar, sin fusionar videos ni recursos de clientes a main. Consulta la [política de mantenimiento](docs/maintenance.md).

Las dependencias y las 28 Skills especializadas permanecen disponibles (13 de Remotion y 15 audiovisuales). Los fotogramas de prueba de CI caducan en un día; las salidas de audio manual en tres días. Guardar las entregas aprobadas fuera del repositorio.

## Herramientas de producción

Consulta [el flujo audiovisual y los perfiles de entrega](docs/production.md). Los comandos `npm run doctor`, `npm test`, `npm run test:render`, `npm run render:social`, `npm run media:probe` y `npm run media:verify` permiten comprobar el entorno, renderizar y verificar archivos. FFmpeg y FFprobe se usan a través de Remotion; las extensiones de transiciones, desenfoque de movimiento, subtítulos y tipografía ya están incluidas en `npm ci`.

## Framework editorial

El [framework audiovisual editorial](docs/editorial-framework.md) permite crear producciones parametrizadas, gráficos, tipografía cinética, subtítulos, mapas, animaciones Lottie y mezcla de audio. Incluye comandos de validación y adaptadores opt-in de voz, transcripción y efectos. No contiene composiciones ni identidades de ejemplo.

Para transcribir audio real, utilizar preferentemente el complemento oficial de ElevenLabs conectado a ChatGPT; importar texto y marcas por palabra en el proyecto, sin servidores propios ni secretos por video. La generación de narración y consulta de voces de ElevenLabs puede realizarse, como alternativa, desde el workflow manual **ElevenLabs - Audio y voces**, con secreto de repositorio y selección dinámica de Voice ID. Consultar las instrucciones de [producción editorial](docs/editorial-framework.md).

## Documentación del estudio

| Documento | Propósito |
| --- | --- |
| [Índice y arquitectura](docs/README.md) | Mapa del sistema y decisiones técnicas |
| [Flujo de producción](docs/production.md) | Instalación, renderizado y control de calidad |
| [Framework editorial](docs/editorial-framework.md) | Componentes, contrato de escenas, audio y comandos |
| [Primera producción y operación de ElevenLabs](docs/first-production.md) | Procedimiento desde el guion hasta la entrega |
| [Mantenimiento y auditoría](docs/maintenance.md) | Ramas, historial, seguridad y verificaciones |

Estado: el estudio está preparado técnicamente y no tiene composiciones registradas. El propietario confirmó la suscripción Creator y la configuración del secreto de ElevenLabs. La transcripción de una grabación mediante el complemento oficial de ElevenLabs en ChatGPT ya se utilizó en una edición entregada fuera de Git; no implica que se haya validado el flujo manual de voz de Actions ni sustituye las pruebas artísticas de futuras producciones. No se requiere una API de OpenAI para dirigir la producción desde ChatGPT/Codex; Whisper por API es opcional.
