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


## Montaje integral y primer lote visual — 6 diciembre 2026

Estado anterior f3f02cced447f4df572830b189a53a0ea0af5bd8: la [CI](https://github.com/axlriveras/Remotion/actions/runs/47714708402) falló por referencia equivocada a origen-voice-v4.txt; corregida a origin-voice-v4.txt y se recalculó la longitud de textos. [Preflight](https://github.com/axlriveras/Remotion/actions/runs/47714708587) GET obtuvo 401/200/401 (modelos/voz/suscripción). Reconoce la voz George; no verifica disponibilidad V4, saldo, tarifa ni ausencia de sobrecoste. No se consumieron créditos nuevos ni se sintetizó. Requiere permisos de lectura de modelos y suscripción en la clave existente, sin compartir el secreto; volver a preflight tras corregirlo.

Se generó un tablero original de seis placas cinematográficas de Origen (ImageGen 5bca6036-49a6-430f-b501-b774f3fba057), recortado y verificado localmente en seis JPEG, de resolución de previsualización 375–376 × 676. Paquete Panem-placas-origen.zip (seis archivos y procedencia), disponible en la conversación; huellas y rutas en origin-art-import.json. **No están todavía en Git**: el conector permite blob base64 pero no lectura directa de binarios de la sesión. Importación segura opcional: node scripts/panem-origin-art.mjs import Panem-placas-origen.zip. No confundir generación con transferencia. Revisar resolución antes de entrega. Un segundo intento que incluyó texto, mapas y paneles no solicitados se descartó; no se incorporó.

Se creó ARPanemDocumental, línea de tiempo de los ocho capítulos y 46 planos únicos del inventario, con texto del guion conservado íntegramente, duración estimada 501 s y animaciones específicas (13 distritos, 24 tributos, cronología de edades, 20 frente a 5 papeletas, diagramas cualitativos y títulos). Las placas ausentes se identifican expresamente con tarjetas de preproducción, no se sustituyen por fondos repetidos. La composición incorpora apertura aprobada con voz y capítulos restantes mudos, no alineados; preview=false bloquea render final. Falta importar las seis placas, crear 40 placas adicionales de calidad suficiente, resolver preflight y generar/alinear audio, sonido, ajustes y render final. La automatización está pausada por decisión del usuario mientras trabajamos en chat. No se usó Codex. CI del nuevo commit pendiente.

### Automatización de sincronía y revisión de la línea de tiempo

Se corrigió el orden visual de las teselas para que 12–18 años preceda a las raciones, manteniendo texto y 46 activos. Se implementó alineación local por capítulo (faster-whisper CPU, sin síntesis ni servicios de pago) con comprobación SHA-256 de cada MP3 aceptado y del guion, salida de evidencias y registro de discrepancias. `scripts/panem-conform.mjs` usa exclusivamente marcas observadas de una transcripción coincidente, recalcula cortes, duración y subtítulos por frases, y bloquea discrepancias para revisión. `PanemDocumentary.tsx` puede reproducir voces ya alineadas y captions por capítulo. No se han producido ni alineado voces nuevas aún; no atribuir a pruebas sintéticas sincronía real. La puerta de candidato exige todas las voces y placas, estado de conformado y `documentary-release-readiness.json` revisado. Nuevo workflow de 46 fotogramas para revisar la composición completa, sin renderizar ocho minutos mudos; se limita el workflow de apertura a sus entradas para ahorrar minutos. La CI y la revisión de la nueva versión se deben comprobar. Continúa el bloqueo de permisos de ElevenLabs y la transferencia de las seis placas; quedan 40 imágenes pendientes. Se descartó otra salida de imagen errónea que mostraba un cartel y un progreso ficticio del 100 %: no corresponde a un render real.

### Diseño sonoro original provisional

Se añadió `npm run panem:score`: síntesis determinista PCM mono 24 kHz, ambiente armónico, texturas y pulsos discretos que cambian por capítulo; la apertura aprobada permanece en silencio de música. Se genera a partir de la duración vigente y no usa muestras, banda sonora oficial, servicios externos ni créditos. El archivo derivado `audio/score.wav` y su manifiesto se ignoran en Git; en Studio se reproduce si existe y `score=true` con ganancia provisional 0.38. El workflow Panem - Ambiente sonoro original produce WAV y SHA-256, no un MP4 final. Regenerar después de conformar voces; revisar escucha, mezcla, dinámica y transiciones antes de candidato. CI y ejecución real del nuevo script pendientes. Las restricciones de publicación, permisos de voz y placas pendientes permanecen.

### Revisión visual real de los 46 planos de preproducción

[Workflow 47716113858](https://github.com/axlriveras/Remotion/actions/runs/47716113858) completado; artefacto 16015970566 contiene 46 PNG de control. Se descargó y examinó la hoja de contacto de los 46 fotogramas: todos los planos existen, pero son marcadores de recursos pendientes, no material cinematográfico final. Detectados solapamiento del título «UNA CAPITAL, TRECE DISTRITOS» con su cuadrícula y anchura excesiva de «ENTRETENIMIENTO». Se ajustó escala tipográfica según la palabra más larga, jerarquía de escenas con gráfico y espacio de reserva. Pendiente comprobar nuevos fotogramas. No confundir esta inspección con aprobación de placas o narración.

## Ampliación de la dirección visual aprobada por Axl — 6 diciembre 2026

El propietario aprobó incorporar personajes y elementos reconocibles de las películas además de las placas originales: Katniss Everdeen para desigualdad y teselas; Snow para concentración del poder y propaganda; Caesar Flickerman para el espectáculo mediático; Haymitch para el patrocinio; agentes de la paz para control territorial; emblemas de distritos cuando sean pertinentes a su economía, y el sinsajo como motivo de identificación. Usar estas referencias con propósito analítico, no como decoración repetitiva. Priorizar fuentes originales o promocionales verificables y autorizaciones/licencias cuando sean necesarias; registrar fuente, obra, titular, uso previsto, estado de derechos y hash de cada archivo incorporado. La aprobación creativa de Axl no equivale a licencia de terceros. No presentar imágenes generadas como fotogramas auténticos ni sustituir la identidad del ensayo. El sinsajo de la apertura ya está incorporado; las demás referencias son **pendientes de investigación, obtención e integración**, no activos existentes. No publicar hasta resolver derechos.

ElevenLabs: el preflight de lectura obtuvo 401 para modelos, 200 para la voz y 401 para suscripción. Axl debe editar la clave existente con acceso de lectura a Models y User, manteniendo Text to Speech, Voices Read e History Read. Conservar las restricciones y verificar que no haya facturación por excedentes; no compartir el secreto, no regenerar ni rotar la clave salvo necesidad. Tras su confirmación, ejecutar de nuevo solo el preflight y comprobar los límites ya documentados antes de cualquier síntesis. No se efectuaron llamadas nuevas de síntesis ni se incorporaron otros recursos en esta actualización.

### ElevenLabs — permisos confirmados y comprobación de tarifa

El propietario actualizó los permisos y confirmó continuar. La repetición de preflight GET (job 146295557569, run 47714708587) obtuvo 200/200/200 en modelos/voz/suscripción, modelo Eleven v4 disponible, George confirmado, suscripción activa, saldo suficiente para 7033 créditos base y excedentes desactivados. La única puerta pendiente es confirmar la tarifa de esa voz profesional. No se ha sintetizado nada. Se añadió una consulta GET a /v2/voices filtrando explícitamente por el ID de George y excluyendo tarifas personalizadas (`include_custom_rates=false`), según https://elevenlabs.io/docs/api-reference/voices/search. Solo habilitar síntesis si el filtro confirma la voz exacta o la metadata confirma tarifa estándar, manteniendo todas las demás condiciones. Si los datos resultan ambiguos, no eludir el límite. Preflight no consume créditos ni imprime datos de cuenta privados.
