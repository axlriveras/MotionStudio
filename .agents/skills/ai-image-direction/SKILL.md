---
name: ai-image-direction
description: Prepara y verifica prompts y recursos generados por IA con coherencia de sujetos, localizaciones, encuadre y estilo.
---

# Dirección de imágenes IA

## Entrada
Storyboard, styleframes aprobados, referencias permitidas, proveedor y presupuesto.

## Flujo
Por plano redactar sujeto/acción, entorno específico, escala, lente aparente, luz, composición, textura, paleta, restricciones y proporción. Usar referencia autorizada para mantener identidad; exigir espacio negativo cuando haya texto. Mantener un ID distinto por imagen y guardar prompt, modelo, semilla si existe, fecha y derechos. No generar collages saturados ni repetir una misma imagen salvo intención documentada. Validar manos, logos, geometría, fidelidad y similitud visual; rechazar fallos. Los proveedores externos requieren autorización y no se invocan durante render/CI.

## Salida y revisión
Guardar decisiones y artefactos de producción dentro de la marca correspondiente. Respetar AGENTS.md, las autorizaciones de recursos y costes, y documentar límites o comprobaciones pendientes. No considerar una generación o render sin inspección como entrega aprobada.

## Relacionadas
cinematic-direction, visual-continuity.
