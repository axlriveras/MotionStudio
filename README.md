# Remotion — Estudio limpio

Este repositorio es el **entorno base** de Remotion, React y TypeScript. Se reorganizó para comenzar desde cero.

**Estado actual: sin proyectos, videos, composiciones, imágenes, música ni renders de campañas.** Al abrir Remotion Studio, la lista de composiciones aparecerá vacía: es intencional.

Se conservan la configuración del Codespace, las dependencias, el control de versiones y las **13 Skills de Remotion** para el agente de programación.

## Iniciar en el Codespace

```bash
npm install
npm run dev
```

Para validar el entorno:

```bash
npm run typecheck
npm run compositions
```

`npm run compositions` puede informar que no hay composiciones; **no es un fallo del proyecto** cuando todavía no hemos creado ninguna.

## Organización de nuevos proyectos

```text
src/
  index.ts               # Registro de Remotion (infraestructura)
  Root.tsx               # Punto único donde registraremos las composiciones
  projects/              # Un directorio por video o campaña
  shared/                # Componentes de uso común

public/
  projects/              # Recursos de cada proyecto, agrupados por su nombre
  shared/                # Recursos genéricos reutilizables

docs/                    # Guiones, fuentes, especificaciones, decisiones

.agents/skills/           # Skills instaladas
.github/workflows/ci.yml # Comprobación de TypeScript
```

### Convención por proyecto

Por ejemplo, cuando creemos un documental llamado `mi-documental`:

- Código: `src/projects/mi-documental/`
- Fotografías, clips y audio: `public/projects/mi-documental/`
- Guion y fuentes: `docs/mi-documental.md`
- Registro: `src/Root.tsx` con un ID único

**Primero crear y aprobar una prueba corta en Remotion Studio.** Solo entonces se construye el video completo. No agregar proyectos ni contenido de ejemplo sin indicación expresa.

## Comandos

- `npm run dev` — iniciar Remotion Studio.
- `npm run studio` — equivalente a `dev`.
- `npm run typecheck` — comprobar tipos de TypeScript.
- `npm run compositions` — listar composiciones cuando existan.

## Respaldo previo a la limpieza

Se conserva toda la versión anterior en la rama de GitHub:

`backup/remotion-completo-antes-de-limpieza-2026-11-12`

Esa rama es una copia recuperable y **no forma parte de la rama principal limpia**.

No eliminar la rama de respaldo sin una solicitud explícita.
