# Convenciones para el agente de Remotion

## Estado de este repositorio
Es un **estudio vacío**, sin videos ni composiciones. No recrear plantillas anteriores, demos ni recursos audiovisuales hasta que el usuario elija un proyecto.

## Organización
- `src/projects/<slug>/`: código específico de un proyecto.
- `public/projects/<slug>/`: imágenes, clips, voz, música y demás recursos del proyecto.
- `src/shared/` y `public/shared/`: recursos verdaderamente reutilizables.
- `docs/`: guiones, fuentes históricas, derechos de uso y decisiones.
- `src/Root.tsx`: registro de las composiciones, inicialmente vacío.
- Mantener instaladas las Skills de `.agents/skills/`.

## Flujo de trabajo
1. Consultar las Skills de Remotion adecuadas.
2. Crear un proyecto pequeño y abrir Remotion Studio para revisar la presentación.
3. Verificar el **resultado visual** con capturas o reproducción real, además de TypeScript.
4. Mantener sincronizados React, Remotion y paquetes `@remotion/*`.
5. No afirmar que un render, animación, imagen o archivo está presente sin comprobarlo.
6. No generar ni registrar composiciones distintas de las pedidas.
7. No subir secretos ni multimedia de terceros sin licencia.
8. Conservar la rama de respaldo de la limpieza hasta que el usuario solicite eliminarla.

## Comandos
- `npm run dev`
- `npm run typecheck`
- `npm run compositions` (solo cuando haya composiciones)
