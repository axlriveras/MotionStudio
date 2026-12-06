# Panem — Plan de producción integral

Estado: guion y recursos planificados, no documental renderizado. La apertura conserva su voz original. Se preservaron literalmente los párrafos restantes del guion base para no perder profundidad; Origen conserva su adaptación oral. La duración dependerá de las tomas reales.

| Capítulo | Palabras | Caracteres | Placas nuevas previstas |
| --- | ---: | ---: | ---: |
| 2. El origen del poder | 112 | 730 | 6 |
| 3. Producir no es distribuir | 148 | 937 | 8 |
| 4. Una sociedad fragmentada | 180 | 1132 | 7 |
| 5. Las teselas: el riesgo desigual | 180 | 1112 | 6 |
| 6. Los Juegos como institución | 194 | 1279 | 9 |
| 7. El control de lo que creemos | 190 | 1191 | 7 |
| 8. El poder depende de quienes lo sostienen | 99 | 652 | 3 |
| Total nuevo | 1103 | 7033 | 46 |

Rutas: `src/brands/axl-rivera/projects/panem-sistema-de-poder/production-plan.json` y los archivos `<capítulo>-voice-v4.txt`. Cada placa tiene un brief propio; el inventario NO significa que existan archivos. Los recortes reutilizados en Origen son provisionales. Generar recursos originales específicos de cada concepto y registrar procedencia, hash y revisión; no utilizar imágenes repetidas para cubrir escenas. Rótulos y datos se animan en código: 20 frente a 5 papeletas a los 16 años (no probabilidad absoluta), 12 × 2 = 24 tributos en edición ordinaria. No revelar desenlace de Amanecer en la cosecha.

## Puerta de coste de voz

El flujo delegado limita la síntesis nueva a 10 000 caracteres y 15 000 créditos incluidos en el plan; sin cargo adicional. `panem-voice-preflight.mjs` y su workflow de solo lectura verifican modelo, voz, límites y saldo mediante GET. No sintetizan. Los campos de tarifa de voz, saldo o facturación desconocidos bloquean síntesis. La documentación de los contratos se consultó en https://elevenlabs.io/docs/api-reference/models/list , https://elevenlabs.io/docs/api-reference/user/subscription/get/ y https://elevenlabs.io/docs/api-reference/voices/get . No asumir que el endpoint con timestamps de V4 funciona por pasar preflight. Comprobar compatibilidad, refrescar controles antes de cualquier síntesis separada y acotada, mantener un registro de caracteres y créditos y no reintentar a ciegas. No hacer POST pagado en CI. El preflight no modifica cuenta ni imprime datos completos de suscripción. La rama Panem sigue detrás del main en la integración V4; resolver divergencia con cuidado antes de reutilizar sus adaptadores.

## Entrega

Completar placas reales, narración, sincronía, subtítulos, diseño sonoro, ensamblaje, verificación técnica y visual de todos los capítulos. No publicar ni fusionar PR #4. Revisar derechos del emblema antes de publicación. No afirmar que existe un video completo por un plan, una animática o un CI exitoso.
