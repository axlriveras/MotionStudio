---
name: component-catalogs
description: Integra componentes de Remotion Elements, RemotionUI, Remocn y escenas 3D de forma compatible y auditable.
---

# Catálogos de motion

## Entrada
Composición real, necesidad visual, licencia y versión instalada.

## Flujo
Consultar docs/ai-film-studio.md y upstream.json. Remotion Elements en 4.0.543 admite elements use <URL> --composition <ID> --dry-run; no usar add-library que exige 4.0.547. Revisar código, archivos, licencias y dependencias; copiar únicamente el elemento necesario, adaptar a la marca y renderizar. RemotionUI y Remocn son registros de código, no paquetes runtime; no ejecutar init que sustituya estructura o Root. Para 3D preparar instalación exacta con film:integrations, verificar lock y usar ThreeCanvas con angle. No activar MCP remoto ni ejecutar instaladores externos sin revisar.

## Salida y revisión
Guardar decisiones y artefactos de producción dentro de la marca correspondiente. Respetar AGENTS.md, las autorizaciones de recursos y costes, y documentar límites o comprobaciones pendientes. No considerar una generación o render sin inspección como entrega aprobada.

## Relacionadas
advanced-motion-design, brand-consistency.
