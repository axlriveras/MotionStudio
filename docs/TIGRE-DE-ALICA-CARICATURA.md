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


## Versión con ritmo dinámico (80 segundos)

Se mantiene intacta la duración original: \`2400\` fotogramas a \`30 fps\`. Cambia la **densidad narrativa**, no el tiempo total.

### Hook: primeros cuatro segundos

- 0–1 s: pregunta en pantalla «¿UN TIGRE?»
- 1–3 s: remate visual «¡SÍ, PERO ES UN APODO!»
- 3–4 s: entra «EL TIGRE DE ÁLICA», después se revela su nombre «Manuel Lozada».
- La caricatura ya está activa desde el primer fotograma, con expresión de sorpresa y un gesto dirigido al espectador.

### Dinamismo que se incorpora a toda la película

- **Movimiento de cámara** continuo muy sutil, con acentuaciones cada 2,4 segundos.
- **Cambio de pose** del personaje cada 2,35 segundos, incluyendo presentar, sorpresa, señalar, pensar o adoptar un gesto decidido.
- **Captions con cuatro ideas por capítulo**: texto cambia dentro de cada escena en lugar de permanecer más de diez segundos estático.
- **Sellos y anotaciones animados**: fechas, giros de la historia y preguntas aparecen y desaparecen para reforzar las ideas.
- **Barrido de entrada** de menos de un segundo y superposiciones suaves entre capítulos.
- El desenlace de 1873 mantiene un tono respetuoso; la energía visual no trivializa las muertes ni las contradicciones políticas.

### Dirección de la narración

Se propone una voz cercana, con curiosidad y cambios de intención, sin impostar una voz infantil. La caricatura no debe hacerse pasar por una reconstrucción histórica de Lozada. La boca se mueve de manera ilustrativa, **no es lip-sync sincronizado a voz real**.

| Rango | Locución sugerida |
| --- | --- |
| 0–10 s | «¿Un tigre que hizo historia en Nayarit? Tranquilo: no hablamos de un felino. Así apodaban a Manuel Lozada, uno de los personajes más controvertidos del siglo diecinueve.» |
| 9–21 s | «Su historia comienza en un mundo de haciendas y disputas por la tierra. Numerosas comunidades defendían bienes que consideraban propios, mientras la región atravesaba grandes conflictos políticos.» |
| 20–32 s | «Desde mil ochocientos cincuenta y ocho crecieron los Pueblos Unidos del Nayarit. No se trataba de una sola comunidad ni de un solo dirigente: había distintas voces, demandas y formas de organización.» |
| 31–43 s | «Y aquí viene una contradicción importante. Lozada tuvo vínculos con los conservadores y el Segundo Imperio. Algunos lo recuerdan como defensor; otros cuestionan su poder y sus decisiones.» |
| 42–54 s | «El diecisiete de enero de mil ochocientos setenta y tres se proclamó el Plan Libertador de los Pueblos Unidos. Fue un nuevo desafío al gobierno federal, pero la campaña pronto dio un giro.» |
| 53–67 s | «A finales de enero, sus fuerzas fueron derrotadas en La Mojonera. Meses después, tras ser capturado, Manuel Lozada fue fusilado el diecinueve de julio de mil ochocientos setenta y tres.» |
| 66–80 s | «Entonces, ¿quién fue el Tigre de Álica? ¿Un defensor de comunidades, un caudillo, o ambas cosas en distintos momentos? La historia no cabe en una etiqueta. Su legado todavía se debate.» |

**Nota:** los tiempos son de montaje y se solapan visualmente; el texto de voz debe grabarse, medirse y retemporizarse antes del corte final. No hay locución ni música agregadas por este cambio. No inventar una pista o simular sincronización labial exacta.

Fuente: \`docs/TIGRE-DE-ALICA.md\` mantiene la bibliografía y las distinciones entre hechos, diagramas y recreación artística.
