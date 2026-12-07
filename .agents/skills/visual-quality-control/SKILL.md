---
name: visual-quality-control
description: Evalúa storyboard y renders de video, continuidad, composición, ritmo, legibilidad, assets, audio y defectos técnicos.
---

# Control de calidad audiovisual

## Entrada
Plan, video final, composición y requisitos de entrega.

## Flujo
Ejecutar film:plan --check-assets, media:verify y film:review según docs/ai-film-studio.md. Inspeccionar realmente los fotogramas generados, incluyendo cortes; revisar safe zones, texto, logos, recortes, jerarquía, continuidad y similitud visual. Escuchar el render completo; confirmar defectos detectados (negros, congelados, silencios pueden ser intencionales). Clasificar bloqueante/advertencia/estético y registrar timestamps; iterar render → inspección → corrección. Nunca declarar QA visual aprobada por solo tests, hashes o FFprobe. Informar filtros no disponibles.

## Salida y revisión
Guardar decisiones y artefactos de producción dentro de la marca correspondiente. Respetar AGENTS.md, las autorizaciones de recursos y costes, y documentar límites o comprobaciones pendientes. No considerar una generación o render sin inspección como entrega aprobada.

## Relacionadas
visual-continuity, sound-design.
