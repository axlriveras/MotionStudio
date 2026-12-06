# Panem — Capítulo 02: El origen del poder

**Estado:** preproducción visual, no tiene voz todavía. **Composición:** ARPanemOrigen, vertical 1080×1920, 30 fps, 1560 frames / 52 s provisionales. No es una segunda producción ni una demo: es el siguiente bloque del documental, aislado para editar y conformar a la voz antes de unirlo a la apertura.

## Narración propuesta para George, Eleven v4

Para entenderlo, hay que regresar al origen de Panem. Pero hay un detalle importante: [curious] ¿quién nos cuenta esa historia?

Según la versión que el Capitolio repite durante la cosecha, una sucesión de catástrofes, crisis ambientales y guerras por los recursos transformó la antigua Norteamérica.

De ese pasado surgió Panem: una capital rodeada de trece distritos.

Pero esa estructura terminó en una guerra civil, conocida como los Días Oscuros.

El Capitolio derrotó a doce distritos, anunció la destrucción del decimotercero e impuso el Tratado de la Traición.

Los Juegos del Hambre se convirtieron en un ritual anual. Y aquel relato no solo explicaba el pasado: también servía para justificar la autoridad del Capitolio.

Configuración aprobada de la apertura: George — Spanish Friendly Narrator, Voice ID vFfadXv092ei40kxCwlq, Eleven v4, estabilidad 50 %, similitud 75 %, intensidad de clonación 0 %, idioma automático, MP3 44.1 kHz / 128 kbps. La etiqueta [curious] es dirección vocal, no texto hablado. No se ha generado esta narración ni consumido créditos. Axl puede generar una toma en la interfaz, escucharla y adjuntarla; usar la toma exacta aprobada. El texto se conserva en `src/brands/axl-rivera/projects/panem-sistema-de-poder/origin-voice-v4.txt`. Duración aproximada, no fijar sincronía hasta medir el MP3.

## Montaje y tratamiento

| Tiempo provisional local | Plano | Tratamiento |
| --- | --- | --- |
| 0–8.6 s | Relato oficial | Capitolio, recorte de expediente y pregunta |
| 8.6–19.8 s | Antes de Panem | Foto industrial atmosférica y tres causas del relato, sobre papel |
| 19.8–24.4 s | Una capital, trece distritos | Dossier editorial y recuento conceptual de 13 unidades, sin mapa |
| 24.4–31.0 s | Días Oscuros | Retratos de trabajadores, contraste, titular y línea roja |
| 31.0–42.6 s | Tratado | Archivo editorial, «destrucción anunciada» del 13, Tratado de la Traición |
| 42.6–52.0 s | Ritual anual | Capitolio, título de los Juegos y relación pasado → autoridad |

Por ahora se reutilizan recortes de los recursos cinematográficos de la apertura para probar continuidad, escala tipográfica y movimiento. Son imágenes conceptuales, no evidencia de fechas, localizaciones, desastres o hechos concretos. Para la versión final crear recursos propios del capítulo: paisaje de Norteamérica postcatástrofe sin mapa de fronteras; ciudad naciente y periferia; escena de rebelión sugerida sin representar violencia explícita; expediente ficticio y pantalla institucional. Mantener carbón, marfil, rojo, latón, atmósfera y profundidad, y no presentar documentos diseñados como oficiales.

La fuente editorial es el [guion base y fuentes](panem-sistema-de-poder.md), sección de origen. Se conserva la distinción entre versión del Capitolio y canon. No se incluyen fechas inventadas ni fronteras de distritos. La interpretación del ritual como legitimación es el argumento del ensayo.

## Integración

- Plan y texto: origin-chapter.json, origin-voice-v4.txt; componente PanemOrigin.tsx.
- El bloque se previsualiza en Studio desde Axl-Rivera > ARPanemOrigen, con aviso «PREVISUALIZACIÓN SIN VOZ · TIEMPOS PROVISIONALES». ARPanemApertura conserva la toma aprobada y sigue siendo independiente.
- El workflow genera seis fotogramas del nuevo capítulo para revisar las composiciones; no exporta el capítulo mudo como video final.
- Próximo paso: obtener voz aprobada, alinear y ajustar los planos y rótulos, crear nuevas placas cinematográficas y subtítulos, luego ensamblar los capítulos en la línea de tiempo del documental. No inventar tiempos ni generar audio sin autorización.

## Recursos definitivos

El inventario de [producción integral](panem-plan-produccion.md) define seis placas propias de Origen. Sustituir reutilizaciones provisionales; no presentar el montaje actual como definitivo.
