---
name: ai-video-direction
description: Planifica generación e importación de clips con modelos externos o ComfyUI local.
---

# Dirección de video IA

## Entrada
Plano aprobado, fotograma de referencia autorizado, duración, movimiento y disponibilidad del proveedor.

## Flujo
Describir una sola acción y cámara coherente; establecer comienzo, final, elementos que permanecen y duración. Generar clips solo cuando el movimiento real aporte valor. Revisar identidad, parpadeo, artefactos, geometría, continuidad y derechos antes de importar. Usar scripts/comfy-local.mjs solo con un workflow API revisado y autorización explícita local; no descargar modelos ni llamar APIs pagadas automáticamente. Registrar procedencia, reintentos y costes, y mantener Remotion independiente del proveedor.

## Salida y revisión
Guardar decisiones y artefactos de producción dentro de la marca correspondiente. Respetar AGENTS.md, las autorizaciones de recursos y costes, y documentar límites o comprobaciones pendientes. No considerar una generación o render sin inspección como entrega aprobada.

## Relacionadas
ai-image-direction, editorial-montage.
