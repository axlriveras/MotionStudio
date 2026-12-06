# Mantenimiento del repositorio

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
- No alterar los dos respaldos ni ramas con trabajo único o PR abiertos. No recuperar producciones históricas sin autorización.
- Revisar CI, dependencias exactas y lockfile antes de integrar código. Usar cambios pequeños y documentados.
- Para una actualización local posterior a la limpieza: `git fetch --prune origin`, y en main limpio, `git pull --ff-only origin main`. No elimina ramas locales ni trabajo sin confirmar.
- En la auditoría, delete_branch_on_merge estaba desactivado. Se puede habilitar la eliminación automática de ramas head de PR fusionados en Settings > General > Pull Requests si el propietario lo decide; las ramas temporales sin PR requieren revisión aparte.
- No exponer secretos, no versionar renders finales, no activar proveedores de pago en CI. Mantener documentación, instrucciones del agente, pruebas y manifiestos sincronizados.
