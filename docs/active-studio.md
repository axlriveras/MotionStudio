# Studio de producciones activas

Un único repositorio, `main` como única rama permanente y un solo Codespace abierto normalmente en `main`. Cada producción vive en su propia rama temporal. Las composiciones activas se reúnen al abrir Studio; nunca se fusionan sus archivos al motor.

## Abrir el estudio

En el Codespace, con main limpio y actualizado:

```bash
git switch main
git pull --ff-only origin main
npm ci
npm run dev
```

Abre el puerto 3000 de Codespaces cuando aparezca Remotion Studio. El inicio consulta las ramas remotas de producción y crea un registro efímero agrupado por marca y proyecto. Si no hay proyectos registrados, el estudio estará vacío. No se crean ejemplos. Los nombres de las carpetas de Remotion usan guiones en vez de espacios por la restricción de Folder (por ejemplo, Axl-Rivera).

Para refrescar después de recibir cambios en ChatGPT/Codex, detén Studio con Ctrl+C y ejecuta de nuevo `npm run dev`. No se necesita checkout de cada rama. No hay sincronización en vivo ni servidor adicional. `npm run project:list` consulta las ramas y muestra su SHA completo y estado (lista/sin registro). El puerto de Studio debe permanecer privado.

## Contrato de producción

1. Crear la rama `production/<marca>/<proyecto>` desde el main actualizado. Usar identificadores en minúsculas, ASCII, números y guiones, sin espacios. Una rama por producción; no crear ramas permanentes ni PR de producción hacia main.
2. Código en `src/brands/<marca>/projects/<proyecto>/`; activos publicables en `public/brands/<marca>/projects/<proyecto>/`; fuentes, guion y derechos en `docs/brands/<marca>/<proyecto>.md`. Mantener todo el código y los activos específicos de la producción dentro de sus respectivas carpetas. Los cambios reutilizables del motor van en un PR separado a main.
3. Cuando exista una composición solicitada, crear `src/brands/<marca>/projects/<proyecto>/register.tsx`. Exportar por defecto un componente React sin propiedades obligatorias que devuelva las composiciones reales. No llamar registerRoot, no modificar src/Root.tsx y no envolver las composiciones en otra carpeta de marca. Asignar IDs globalmente únicos con prefijo de marca y proyecto.
4. Subir commits a esa rama para que aparezcan en el catálogo. Los borradores sin registro se anuncian pero no se cargan. No crear composiciones de muestra.
5. Revisar con Remotion, verificar medios y revisar visual y auditivamente la entrega completa. `main` se mantiene limpio.

Ejemplo de registro, solo como referencia de contrato; no crear un proyecto ficticio:

```tsx
import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';

export default function Project() {
  return <Composition id="MarcaProyectoVertical" component={Video}
    durationInFrames={300} fps={30} width={1080} height={1920} />;
}
```

Adaptar el componente, sus props, cálculo de duración, formato y FPS al proyecto real. Para recursos usar `staticFile('brands/<marca>/projects/<proyecto>/archivo.ext')` o las rutas compartidas existentes.

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev` o `npm run studio` | Abre el catálogo completo desde main. |
| `npm run project:list` | Consulta las producciones remotas y sus SHA. |
| `npm run compositions` | Enumera las composiciones del catálogo. |
| `npm run render -- ID out/video.mp4` | Render de una composición activa. |
| `npm run render:social -- ID out/video.mp4` | Render con los parámetros sociales existentes. |
| `npm run still -- ID out/frame.png --frame=30` | Fotograma de una composición activa. |
| `MOTIONSTUDIO_PROJECT=marca/proyecto npm run dev` | Aísla una producción para revisar errores o ahorrar espacio. |
| `npm run studio:local` | Studio convencional del checkout local, útil para desarrollo del motor. |
| `npm run test:active-studio` | Prueba técnica temporal del catálogo y enumeración de Remotion. |

Desde una rama production local los comandos de catálogo usan solo el commit HEAD de esa producción. Desde ramas feat/fix/chore conservan el Studio local del motor. Los comandos del catálogo usan archivos confirmados en Git, no cambios locales sin commit.

## Cerrar una producción

Tras entregar y verificar el render, guardar fuera del repositorio los archivos que el propietario quiera conservar y obtener su autorización explícita para cerrar esa producción. Consultar el SHA y verificar que corresponde a la última versión aprobada:

```bash
npm run project:list
npm run project:finish -- marca/proyecto SHA_COMPLETO --confirm-delivery
```

Sustituir los marcadores por valores reales. El cierre exige permisos de escritura, main como rama local, una rama de producción válida, el SHA exacto y confirmación de entrega. Si el SHA cambió, se rechaza la operación. No fusiona, no modifica main, no borra renders de out/ ni ramas ajenas. Reiniciar Studio para retirar el proyecto del catálogo. No ejecutar cierres masivos ni borrar recursos no autorizados.

## Arquitectura, límites y seguridad

- El gestor usa Git (fetch de refs production/*, ls-tree y cat-file) para copiar exclusivamente los árboles src/public del motor confirmado y las carpetas de cada producción desde sus commits exactos. Genera un entry point en `.cache/active-studio-*`, ignorado por Git. No usa Git worktrees ni cambia el checkout; la copia evita tener un directorio de trabajo completo por proyecto. Cada sesión/render crea su propia copia y la elimina al terminar normalmente. Los cierres bruscos pueden dejar copias temporales: con Studio y renders cerrados, revisar y retirar solo las carpetas antiguas active-studio-* identificadas dentro de .cache/.
- El registro y el directorio public se pasan juntos a la CLI de Remotion. Se rechazan enlaces simbólicos, submódulos y rutas inválidas, y no se permite sobrescribir archivos de otra producción. No se copian cambios de motor hechos en ramas de producción. Mantener versiones compatibles con main. Un registro inválido, IDs duplicados, recursos ausentes o imports fuera del contrato pueden impedir que Remotion cargue; corregir esa producción o usar el filtro de proyecto.
- Solo se incluyen ramas del origin configurado y código de confianza. El repositorio es público: nunca subir guiones confidenciales, datos personales, voces privadas, materiales no autorizados, credenciales ni entregas finales. Eliminar una rama retira su referencia, pero no garantiza borrar sus objetos Git, forks, cachés o copias externas. Los recursos privados deben permanecer fuera de Git; este catálogo solo carga archivos Git publicables confirmados. No activar Git LFS, almacenamiento externo ni proveedores de pago sin autorización.
- No se crean nuevos servicios, tareas en segundo plano, dependencias ni permisos especiales de Actions. La apertura necesita conexión y acceso de lectura a origin. Si la actualización remota falla, se informa el error en lugar de mostrar un catálogo posiblemente desactualizado.
- Las pruebas del gestor simulan repositorios y ramas desechables, actualizaciones, recursos binarios, aislamiento y cierres; no representan proyectos del usuario. La prueba de Remotion enumera composiciones sintéticas y no equivale a una revisión artística ni a una verificación del Codespace concreto.
