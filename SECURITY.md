# Seguridad

## Versiones mantenidas

La rama `main` es la única línea mantenida. Las ramas `backup/*` son copias históricas y no reciben parches ni deben restaurarse sin revisión.

## Reportar una vulnerabilidad

No publiques credenciales, datos personales, material privado ni detalles explotables en un issue. Usa la opción privada **Report a vulnerability** de la pestaña Security cuando esté habilitada; si no aparece, contacta al propietario por un canal privado conocido antes de compartir evidencia.

Incluye el componente afectado, impacto, pasos mínimos de reproducción y una propuesta de mitigación. No adjuntes secretos reales: usa valores revocados o ficticios.

## Respuesta ante una credencial expuesta

1. Revocar o rotar la credencial en el proveedor antes de modificar el historial.
2. Revisar logs, artefactos y usos no autorizados.
3. Sustituirla por un secreto de GitHub o una variable local ignorada.
4. Evaluar la limpieza del historial por separado; no reescribir ramas de producción o respaldo sin autorización explícita.

El repositorio no debe activar automáticamente proveedores de pago. Las llamadas con consumo requieren autorización explícita y límites documentados.
