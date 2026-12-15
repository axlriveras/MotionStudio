# Mantenimiento del repositorio

## Estado vigente y política de cierre (2026-12-15)

La comprobación remota de main en `196ecc5dd8e6d955af044d593ae2adc0ceff80f7` confirmó una única rama permanente (`main`), cero PR abiertos, cero issues abiertos y ningún video, audio o composición de producción en su árbol. Las dos ramas de respaldo anteriores y las ramas de producción/experimentos fueron retiradas; no recrearlas. Las referencias a ramas y recomendaciones administrativas de las auditorías anteriores son evidencia histórica, no inventario vigente. main está protegido y la eliminación automática de ramas fusionadas está habilitada; no se verificaron todos los detalles del ruleset por limitaciones de acceso administrativo.

- Conservar el motor, las identidades, los componentes compartidos y las 28 Skills. Mantener main vacío de producciones. Crear ramas temporales para cada proyecto; no fusionar el material de entregas a main. Retirar las ramas terminadas tras la entrega y autorización del propietario. No reescribir el historial.
- PR #23 integrado; CI de main y comprobaciones de Dependabot y CodeQL aprobadas. React/React DOM 19.3.1, Remotion 4.0.549, Node 22 y TypeScript 5.9.3.
- Antes de esta corrección se observaron 24 artefactos temporales (156 943 047 bytes) de pruebas y producciones anteriores, con caducidad del 22 al 29 de diciembre de 2026. No son archivos versionados. La conexión disponible no ofrece borrado de artefactos; no se afirma haberlos eliminado. Se reduce a un día la retención de los fotogramas de CI futuros, conservando el control visual. Las salidas manuales de audio mantienen tres días. No se añaden workflows de limpieza ni se alteran las retenciones de archivos existentes.

Las secciones de auditoría fechadas que siguen describen el estado en su fecha original.

## Auditoría de seguridad y eficiencia del 2026-12-08

Repositorio confirmado: `axlriveras/MotionStudio`, rama predeterminada `main`. La revisión cubrió configuración pública, ramas, historial Git, Actions, artefactos, dependencias, permisos de workflows, credenciales y tamaño del repositorio.

Cambios preparados en `chore/repository-security-audit-20261208`:

- Remotion y todos sus paquetes directos se actualizaron en bloque de `4.0.543` a `4.0.549`, conservando versiones exactas y alineadas. El parche elimina los avisos de seguridad reportados por `npm audit` para Studio, renderer y dependencias transitivas.
- CI se limita a pushes de `main` y pull requests hacia `main`; las producciones de ramas conservan sus workflows propios. Las ejecuciones obsoletas del mismo PR se cancelan, npm reutiliza caché y la resolución de Remotion usa el binario ya instalado.
- Las Actions externas quedaron fijadas por SHA, con permisos globales `contents: read` y credenciales de checkout deshabilitadas.
- CI rechaza patrones conocidos de credenciales mostrando únicamente las rutas afectadas y ejecuta `npm audit --audit-level=high`.
- Dependabot revisa npm y GitHub Actions semanalmente, agrupando toda la familia Remotion para evitar versiones incompatibles.
- Se ampliaron exclusiones de llaves y configuración local, se añadió una política de seguridad y un checklist de PR.

Hallazgos sin cambios destructivos:

- `main` no tenía protección ni ruleset visible. La conexión de GitHub utilizada para la auditoría no dispone del permiso administrativo necesario para crearlos; el propietario debe configurarlo en Settings.
- Se observaron 557 ejecuciones de Actions y 219 artefactos. La mayoría proviene de producción activa en ramas; no se eliminaron runs, artefactos ni ramas. La reducción de CI duplicada y la cancelación por concurrencia evitan consumo futuro innecesario sin interrumpir renders específicos.
- Existen 24 ramas remotas además de `main`, incluidas las dos copias históricas. Varias contienen trabajo audiovisual exclusivo y reciente; no se eliminó ninguna.
- Se revisaron 133 copias de workflows a través de todos los refs. No se encontró `pull_request_target`. Los workflows de `main` quedaron fijados por SHA; ramas históricas y producciones activas todavía contienen Actions referenciadas por etiqueta, y seis workflows antiguos solicitan escritura para conservar recursos o resultados en su propia rama. No se reescribieron esas ramas porque contienen material exclusivo o respaldos.
- Varios workflows de una sola ejecución conservan la condición del nombre anterior `axlriveras/Remotion`, por lo que están inertes tras el cambio a MotionStudio. Se conservaron como evidencia histórica; no deben reactivarse ni modernizarse sin revisar primero su consumo, permisos y propósito.
- El escaneo de todos los refs no encontró tokens con formatos conocidos ni llaves privadas. Las coincidencias genéricas correspondían a variables de entorno de ejemplos de mapas, no a valores embebidos.
- El paquete Git ocupa aproximadamente 16 MiB y no contiene renders grandes en `main`; los resultados audiovisuales siguen en artefactos temporales o en `out/`, ignorado.
- La validación con el Node 22 fijado aprobó el render; el Node 24 del entorno de escritorio agotó el tiempo al cargar la raíz. El manifiesto ahora declara `22.x` para impedir instalaciones en una versión no validada, coherente con `.nvmrc`, Dev Container y CI.

Configuración recomendada al propietario, sin costo:

1. Crear un ruleset para `main`: impedir force-push y eliminación, exigir pull request y el check `Validar estudio de Remotion`, y permitir el bypass solo al propietario para emergencias.
2. Mantener Actions con permiso predeterminado de lectura y desactivar la creación/aprobación de PR por workflows salvo necesidad futura.
3. Habilitar **Private vulnerability reporting**, **Secret scanning** y **Push protection** en Settings > Security si GitHub los muestra disponibles para el repositorio público.
4. Habilitar `delete_branch_on_merge` únicamente para ramas de PR; revisar manualmente ramas de producción y conservar siempre ambas `backup/*`.
5. Desactivar Wiki y Projects si no se usan, para reducir superficies administrativas; no afecta Remotion ni los renders.
6. No exigir fijación SHA global de Actions hasta migrar o retirar los workflows de las ramas activas; aplicarla antes rompería renders y procesos de recuperación que aún viven fuera de `main`.

## Inventario auditado el 2026-12-06

Se revisaron los ocho refs existentes antes de la limpieza. Base auditada: `23b130b52c151dc5969e2e6b9a7dc32678dc311a`.

| Rama | SHA auditado | Clasificación |
| --- | --- | --- |
| main | 23b130b52c151dc5969e2e6b9a7dc32678dc311a | Desarrollo principal |
| backup/remotion-completo-antes-de-limpieza-2026-11-12 | bae892b3c7bca8d81a34c39e440934c6ba40d687 | Respaldo, conservar |
| backup/tigre-de-alica-antes-de-reiniciar | bc3335b954e2bc24049b67825f166ae9a971f1fc | Respaldo, conservar |
| chore/production-tooling | 935f9a1c43c11562ef74d20b16ccd2fbb0ae9e5c | Retirar: PR 1 fusionado |
| feat/editorial-ai-framework | 5129331b663c35113d8724652e6cbb635df8db06 | Retirar: PR 2 fusionado |
| feat/elevenlabs-actions | d147d018a4918da8e9da11610ff9c62d3078bd4b | Retirar: PR 3 fusionado |
| chore/production-lock-resolution | 61497850fb56dbd504fe822fbc10dd916a592ed2 | Retirar: CI temporal |
| chore/editorial-lock-resolution | 482dbfb69ed1a1efe3e1e54435974c040f743efb | Retirar: CI temporal |

Los tres PR fueron fusionados mediante squash: se verificó igualdad exacta del árbol Git de cada rama con su commit de integración (respectivamente 20578dcf, 9d32f662 y 23b130b). Los dos refs de resolución de dependencias difieren de su padre únicamente en .github/workflows/ci.yml; sus ejecuciones terminaron correctamente y las resoluciones npm están incluidas en main. No hay PR de desarrollo abiertos entre los tres revisados. Los respaldos no se inspeccionan para restaurarlos ni se alteran.

La retirada se ejecutó mediante un workflow auxiliar de alcance limitado, con verificación previa de las referencias y eliminación atómica condicionada a los SHA auditados. La rama auxiliar se eliminó en la misma operación y su workflow no se fusionó. Resultado: [ejecución de limpieza aprobada](https://github.com/axlriveras/Remotion/actions/runs/47687740680). La consulta posterior de [Branches](https://github.com/axlriveras/Remotion/branches) confirmó únicamente main y ambos respaldos, con sus SHA originales intactos antes de esta actualización documental. Cinco ramas de trabajo retiradas; ninguna restauración ni eliminación de archivos de producción.

## Historial técnico y evidencia

| Hito | Integración | Evidencia |
| --- | --- | --- |
| Tooling de producción | [PR 1](https://github.com/axlriveras/Remotion/pull/1), 20578dcf | npm ci, binarios y render técnico |
| Framework editorial | [PR 2](https://github.com/axlriveras/Remotion/pull/2), 9d32f662 | once escenas, transiciones, audio y validación |
| ElevenLabs manual | [PR 3](https://github.com/axlriveras/Remotion/pull/3), 23b130b | [CI aprobada](https://github.com/axlriveras/Remotion/actions/runs/47681222962), 27/27 pruebas unitarias, FFmpeg/FFprobe 7.1, TypeScript, render técnico e integral H.264/AAC, registro vacío |
| Resoluciones temporales de dependencias | npm lockfile | [tooling](https://github.com/axlriveras/Remotion/actions/runs/47673504180), [editorial](https://github.com/axlriveras/Remotion/actions/runs/47675560111), ambas exitosas |

Las pruebas de proveedores usan respuestas simuladas. No hay prueba real de ElevenLabs ni revisión artística de una producción comercial. El usuario confirmó Creator y el secreto, sin verificación de permisos efectivos. No se han iniciado llamadas pagadas por estas implementaciones.

## Política de trabajo y limpieza

- Mantener main como rama activa. Las ramas feat/, fix/, chore/ se crean para trabajos concretos y se retiran tras verificar la fusión y ausencia de cambios exclusivos. No basta con `git branch --merged` cuando se usa squash.
- No recrear los respaldos retirados ni recuperar producciones históricas sin autorización. No descartar ramas con trabajo único o PR abiertos salvo decisión expresa del propietario.
- Revisar CI, dependencias exactas y lockfile antes de integrar código. Usar cambios pequeños y documentados.
- Para una actualización local posterior a la limpieza: `git fetch --prune origin`, y en main limpio, `git pull --ff-only origin main`. No elimina ramas locales ni trabajo sin confirmar.
- `delete_branch_on_merge` está habilitado desde la limpieza de diciembre de 2026. Revisar las ramas temporales de producción que no se fusionan y retirarlas con autorización tras la entrega.
- No exponer secretos, no versionar renders finales, no activar proveedores de pago en CI. Mantener documentación, instrucciones del agente, pruebas y manifiestos sincronizados.

## Limpieza de experimentos de transcripción (2026-12-15)

La transcripción real de Emilio se obtuvo mediante el complemento oficial de ElevenLabs en ChatGPT y se reutilizó para las revisiones de edición. Se elimina del árbol de mantenimiento la integración manual Scribe de PR 18 (workflow, tres scripts y guía); los experimentos de Whisper local (PR 17), secreto temporal (PR 19), servidor MCP/Cloudflare (PR 20) y cola de ejecución (issue 21) no se incorporan. Se conserva el historial, el framework Remotion, la integración de voz y efectos previa y las pruebas de CI. Posteriormente se retiraron las ramas de experimentos, producciones y respaldos conforme al reinicio solicitado. No se crea infraestructura ni se cambian credenciales. Las ramas experimentales retiradas no deben reactivarse. La V4 de Emilio permanece como entrega privada, fuera de Git. Priorizar soluciones de producción existentes y evitar desarrollos de infraestructura no necesarios.

## Dependabot: compatibilidad de la cadena audiovisual (2026-12-15)

- PR #12 y #13: checkout v7.0.1 y upload-artifact v7.0.2 integrados tras CI aprobada y comprobación de los SHA contra las etiquetas oficiales. Se mantienen permisos mínimos, credenciales de checkout deshabilitadas y retención de artefactos.
- PR #15 y #16 fallaban al actualizar React DOM y React por separado: npm ERESOLVE y React #527, respectivamente. React y React DOM se actualizan juntos a 19.3.1; @types/react a ^19.3.3. Se combinan exclusivamente las entradas comprobadas de ambos lockfiles. Node 22, Remotion 4.0.549 y el resto de dependencias se preservan.
- PR #14: aunque CI pasó, no se incorpora el salto simultáneo de tipos de Node 22 a 26 y TypeScript 5.9 a 7. Conservar tipos del runtime y compilador comprobado; las migraciones mayores requieren revisión específica. No se desactivan las actualizaciones de seguridad.
- Dependabot agrupa React, React DOM y sus tipos en una familia, antes del grupo general de desarrollo; excluye actualizaciones automáticas de versión mayor de @types/node y TypeScript. La validación del cambio combinado exige CI completa (instalación, auditoría, pruebas, TypeScript y renders) antes de integrar.

## Catálogo de producciones activas

El motor sigue en main y las producciones temporales usan exclusivamente `production/<marca>/<proyecto>`. No fusionar producciones. Abrir `npm run dev` desde main crea una copia aislada temporal y carga las composiciones confirmadas de esas ramas. No es un worktree ni cambia el checkout. Consultar [Studio de producciones activas](active-studio.md). El cierre exige confirmación de entrega y el SHA completo; conserva out/ y no garantiza borrado histórico de objetos Git. El catálogo no añade servicios ni permisos. Validar `npm test` y `npm run test:active-studio` además de los checks de CI antes de integrar cambios al motor.
