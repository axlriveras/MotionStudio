# Convenciones para el agente — Remotion

## Regla principal
**Cada nuevo proyecto debe pertenecer a una marca.** La rama principal es un estudio vacío, sin producciones cargadas. No restaurar plantillas antiguas ni crear demos sin permiso.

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
