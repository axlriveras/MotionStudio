# Flujo de producción audiovisual

El motor conserva sus tres marcas y no registra producciones en main. El [catálogo activo](active-studio.md) las carga temporalmente desde sus ramas. La IA puede generar guiones, código, recursos y narraciones, pero Remotion no genera escenas fotorrealistas ni voces por sí mismo.

## Entorno

- Node.js: usar la versión 22 fijada en `.nvmrc`; instalar con `npm ci`.
- Todas las dependencias directas `remotion` / `@remotion/*` deben fijarse a la misma versión.
- FFmpeg y FFprobe vienen con Remotion. No hace falta instalarlos por separado para el flujo habitual. La compilación incluida tiene menos formatos y filtros que FFmpeg completo; instalar este último solo si un proyecto necesita una función no disponible.
- El toolkit de producción ya incluye `@remotion/transitions`, `@remotion/motion-blur`, `@remotion/google-fonts` y `@remotion/layout-utils`, fijados a la misma versión de Remotion. Para incorporar nuevas extensiones, fijar su versión exacta y actualizar el manifiesto y el lockfile juntos. Revisar el diff, correr `npm ci`, `npm test` y `npm run typecheck` antes de confirmarlos.
- `@remotion/captions` ya es una dependencia directa. No confundir subtítulos con transcripción; esta última requiere un proveedor o herramienta externa.

## Flujo por proyecto

1. Definir marca, objetivo, guion, duración, resolución, FPS y derechos de los recursos.
2. Obtener imágenes, narración y clips externos si hacen falta. No inventar marcas, logos ni fuentes. Guardar los activos en la carpeta pública del proyecto, no entre marcas. Documentar proveedores, permisos y créditos; no incluir claves.
3. Inspeccionar medios con FFprobe antes de componer. Si hace falta recortar en la composición, preferir un recorte no destructivo de Remotion. Solo convertir archivos incompatibles, sin recodificaciones innecesarias.
4. Crear la rama `production/<marca>/<proyecto>` desde main actualizado, registrar solo la composición solicitada en su `register.tsx`, confirmar los cambios y validar una prueba breve en Studio abierto desde main. Revisar encuadre, zona segura, legibilidad, ritmo, transiciones, continuidad y audio.
5. Renderizar y verificar la entrega; revisar visualmente el inicio, cortes y final, escuchar el audio completo y comprobar subtítulos, derechos y resolución. La inspección técnica no sustituye la revisión editorial.

## Comandos

```bash
npm ci
npm run doctor
npm test
npm run typecheck
npm run project:list
npm run dev
npm run media:probe -- public/brands/stay-see/projects/<proyecto>/clip.mp4
npm run media:ffmpeg -- -i entrada.mp4 salida.mp3
npm run media:ffprobe -- -v error -show_streams entrada.mp4
npm run compositions
npm run still -- <ID> out/fotograma.png --frame=30
npm run render:social -- <ID> out/<marca>/<proyecto>.mp4
npm run media:verify -- out/<marca>/<proyecto>.mp4 vertical --require-audio
npm run test:render
```

Sustituir los marcadores por rutas/IDs reales (los comandos de composición solo aplican cuando exista una composición). `render:social` codifica H.264, AAC cuando hay audio, yuv420p y CRF 18. Las dimensiones y FPS pertenecen a la composición; el verificador no redimensiona ni convierte el video.

| Perfil | Resolución | FPS |
| --- | --- | --- |
| vertical | 1080 × 1920 | 30 |
| square | 1080 × 1080 | 30 |
| horizontal | 1920 × 1080 | 30 |

Son perfiles internos de entrega, no requisitos universales de plataformas. El verificador revisa el contenedor reportado por FFprobe, número de pistas de video, códec, resolución, formato de píxel, FPS promedio y duración; exige AAC si hay audio y puede exigir una pista con `--require-audio`. No prueba reproducción completa, FPS constante, niveles LUFS, clipping ni contenido visual. Para perfiles distintos, usar `media:probe` y criterios acordados en el proyecto.

`npm run test:render` crea una composición técnica efímera de medio segundo dentro de `.cache/`, la renderiza en modo no productivo, verifica el resultado con FFprobe y elimina los archivos temporales. No registra ni añade composiciones a Studio o a las marcas.

## IA y licencias

Utilizar proveedores de IA por proyecto, con credenciales de entorno y consentimiento para los materiales utilizados. No instalar servicios de pago sin necesidad. Comprobar la licencia de Remotion antes de renders comerciales y gestionar claves por variables de entorno, nunca en Git. Los renders finales viven en `out/`, ignorado por Git.

Para producciones editoriales con narración, diagramas, escenas parametrizadas y subtítulos, consultar [el framework audiovisual](editorial-framework.md). Las API de audio son opt-in y no se ejecutan durante pruebas o renderizado. La primera producción requiere validar la API real de ElevenLabs, seleccionar una voz autorizada y revisar el resultado visual y sonoro. Consulta [la guía operativa](first-production.md).

Al terminar, conservar la entrega y los respaldos autorizados fuera de Git, verificar la última versión y confirmar el cierre de la rama mediante el procedimiento de [Studio de producciones activas](active-studio.md). Reiniciar Studio para retirar esa producción del catálogo.
