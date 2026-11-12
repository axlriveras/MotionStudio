# El Tigre de Álica — documental en caricatura animada

## Qué cambió

La tercera versión convierte la historia de Manuel Lozada en un documental ilustrado, con un personaje **tigre antropomorfo de sombrero decimonónico**. La animación existe en Remotion: parpadeo, movimiento de boca, cabeza, respiración, brazos, cola y entradas; se calcula según \`useCurrentFrame()\`, por lo que se puede renderizar fotograma a fotograma.

**Cuidado histórico:** «El Tigre de Álica» era un apodo de Manuel Lozada, no una descripción literal. El tigre de este video es un recurso de narrativa gráfica, no una reconstrucción de sus rasgos personales, y no se presenta como imagen de archivo.

Composiciones:
- \`TigreDeAlicaCaricaturaVertical\` — 1080 × 1920, 80 s, 30 fps.
- \`TigreDeAlicaCaricaturaHorizontal\` — 1920 × 1080, 80 s, 30 fps.

Las dos versiones documentales anteriores se conservan.

## Secuencias

| Tiempo | Escena | Animación |
| --- | --- | --- |
| 00–10 s | La leyenda | Tigre en primer plano y títulos que entran de forma independiente |
| 09–21 s | Tierra en disputa | Paisaje vectorial y tigre reflexivo |
| 20–32 s | Pueblos Unidos | Fichas animadas y personaje que señala los hitos |
| 31–43 s | Alianzas | Expedientes políticos y expresión seria |
| 42–54 s | Plan Libertador | Recreación rotulada del documento y gesto de señalamiento |
| 53–67 s | Desenlace | Cronología militar de 1873 |
| 66–80 s | El hombre real | Se contrasta la caricatura con el retrato histórico original |

Los solapamientos forman una composición de 80 segundos. Los paisajes son ilustrativos; no mapas ni reconstrucciones geográficas. Los documentos recreados están rotulados como tales.

## Movimiento y material adicional

El personaje vectorial funciona **sin descargar recursos nuevos**. También existe un GIF de concepto generado en la conversación, con seis poses animadas, que el usuario puede agregar opcionalmente a \`public/images/tigre-de-alica/tigre-animado.gif\`. Para habilitarlo, marcar \`useCharacterGif\` en la composición de Studio; el GIF incluye su propio fondo, de modo que se muestra dentro de un panel enmarcado, a diferencia del personaje vectorial con fondo transparente.

**No confundir los dos formatos:** El personaje de SVG se anima por partes y responde a las poses; el GIF opcional reproduce un bucle fijo, por lo que no reacciona al guion.

## Pendiente

- No hay archivo de locución ni música nueva, por lo que las pistas \`narrationSrc\` y \`musicSrc\` están vacías. El movimiento de boca del personaje es provisional, no sincronización labial real.
- Revisar calidad visual del vector en Studio y después incorporar voz en off para sincronizar gestos y montaje.
- El retrato al final fue obtenido de Library of Congress, LCCN 2005678211.

## Fuentes históricas

Consultar \`docs/TIGRE-DE-ALICA.md\` y \`docs/TIGRE-DE-ALICA-EDITORIAL.md\`. En particular, ver:
- UNAM: [Plan Libertador de los Pueblos del Nayarit, 17 enero 1873](https://hmpi.historicas.unam.mx/index.php/fuentes/planes/plan-nayarit-1873)
- Secretaría de la Defensa Nacional: [Manuel Lozada, 19 julio 1873](https://www.gob.mx/defensa/documentos/19-de-julio-de-1873-fallece-manuel-lozada)
- Library of Congress: [Portrait of Manuel Lozada](https://www.loc.gov/item/2005678211/)

## Cómo probarlo

1. Actualizar el Codespace mediante \`git pull --ff-only\` si no hay modificaciones locales sin guardar.
2. Abrir Remotion Studio → Documentales → \`TigreDeAlicaCaricaturaVertical\`.
3. Reproducir una escena con parpadeo, movimiento del brazo y cambios de escenario. El render final queda pendiente de revisión y aprobación.
