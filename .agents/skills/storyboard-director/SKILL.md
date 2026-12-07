---
name: storyboard-director
description: Diseña storyboard y lista de planos sincronizados con narración, editables y verificables antes de renderizar.
---

# Dirección de storyboard

## Entrada
Guion por beats, duración/fps, dirección y recursos.

## Flujo
Crear un plan JSON v1 según docs/ai-film-studio.md: IDs únicos, from/end en frames, propósito, tipo de plano, movimiento, descripción concreta, assets y rights. Alinear cambios con frases y pausas, no con duración arbitraria. Declarar repeticiones intencionales y fuente de evidencia. Ejecutar npm run film:plan -- <plan.json> antes de generar material y de nuevo con --check-assets después. Revisar continuidad y presupuesto de recursos.

## Salida y revisión
Guardar decisiones y artefactos de producción dentro de la marca correspondiente. Respetar AGENTS.md, las autorizaciones de recursos y costes, y documentar límites o comprobaciones pendientes. No considerar una generación o render sin inspección como entrega aprobada.

## Relacionadas
visual-storytelling, editorial-montage.
