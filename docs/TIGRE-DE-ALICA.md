# El Tigre de Álica — Manuel Lozada

## Alcance
Primer corte de motion graphics documental sobre Manuel Lozada. Composiciones:

- \`TigreDeAlicaVertical\`: 1080 × 1920, 30 fps, 80 segundos
- \`TigreDeAlicaHorizontal\`: 1920 × 1080, 30 fps, 80 segundos

La versión inicial es **una previsualización animada**. Tiene textos, títulos, cronología, un retrato de archivo (cuando la descarga esté completada), gráficos de tierras conceptuales, un esquema de dos lugares y transiciones. **No tiene todavía una locución ni banda sonora**. La locución propuesta a continuación es una guía editable; no se debe afirmar que existe un MP3 hasta grabarlo o producirlo.

## Guion sugerido de voz en off (aprox. 80 segundos)

| Tiempo | Texto de voz |
| --- | --- |
| 0–10 s | «¿Quién fue el Tigre de Álica? Su verdadero nombre era Manuel Lozada. Una figura tan influyente como polémica en la historia de Nayarit». |
| 10–22 s | «Surgió de un mundo de haciendas, desigualdad y conflictos por la tierra. Su poder creció en el occidente mexicano durante el siglo diecinueve». |
| 22–35 s | «Desde 1858 encabezó fuerzas de los Pueblos Unidos del Nayarit. Comunidades que buscaban defender sus bienes colectivos y recuperar tierras en disputa». |
| 35–48 s | «Pero su historia tuvo contradicciones. Combatió junto a los conservadores y se alió con el Segundo Imperio. Algunos lo vieron como defensor; otros, como un caudillo peligroso». |
| 48–61 s | «En enero de 1873, los Pueblos Unidos proclamaron el Plan Libertador desde la sierra de Álica, desafiando al gobierno de Sebastián Lerdo de Tejada». |
| 61–72 s | «Sus fuerzas fueron derrotadas en La Mojonera, cerca de Guadalajara. Meses después fue capturado y fusilado el 19 de julio de 1873, cerca de Tepic». |
| 72–80 s | «¿Rebelde, bandolero o precursor del agrarismo? Manuel Lozada sigue siendo una figura abierta al debate histórico». |

**Nota editorial:** Los 80 segundos son la duración visual; medir la locución real antes del cierre final y ajustar las pausas sin acelerar artificialmente la voz.

## Dirección visual

Documental moderno con paleta nocturna verde petróleo, papel envejecido, tipografía editorial en marfil, acentos dorados y líneas de archivos. Animaciones calculadas por fotograma de Remotion:

- Paisajes montañosos vectoriales, partículas de polvo y luz.
- Retrato de archivo con movimiento óptico controlado.
- Gráfico conceptual de parcelas (**no es un mapa verdadero**).
- Tarjetas tipográficas de alianzas.
- Recreación gráfica del título del Plan Libertador (**no facsímil**).
- Secuencia de lugares La Mojonera → Tepic (**no representa ruta real**).
- Cierre sobre la pluralidad de interpretaciones historiográficas.

No representar dramatizaciones generadas como documentos o fotografías auténticas.

## Recursos

### Retrato histórico
«Manuel Lozada, half-length portrait, turned slightly right», Library of Congress, LCCN 2005678211, publicado en Wikimedia Commons como obra de dominio público.

- https://commons.wikimedia.org/wiki/File:Manuel_Lozada,_half-length_portrait,_turned_slightly_right_LCCN2005678211.jpg
- https://www.loc.gov/pictures/item/2005678211/
- Archivo previsto: \`public/history/manuel-lozada/loc-portrait.jpg\`

El flujo \`.github/workflows/lozada-portrait.yml\` copia el retrato desde Wikimedia Commons y guarda el original en el repositorio. Después de confirmar la existencia del archivo, habilitar \`showArchivePortrait: true\` en \`src/Root.tsx\`.

### Música y narración
Aún por incorporar:
- \`public/audio/tigre-de-alica/narracion.mp3\`
- \`public/audio/tigre-de-alica/musica.mp3\`

Cambiar \`narrationSrc\` y \`musicSrc\` desde las propiedades de composición al incorporar los medios; no reutilizar por defecto el audio comercial de Café Casa Jiménez.

## Fuentes para la verificación histórica

1. Regina Lira Larios, «La imagen inestable de Manuel Lozada. Entre la historia política y la política de la historia», UNAM, 2019. https://doi.org/10.22201/iih.24485004e.2019.57.67170
2. Regina Lira Larios, «Aquí todos somos uno: organización militar y liderazgos divergentes en el movimiento de los Pueblos Unidos del Nayarit, 1858 a 1873», artículo académico. https://www.scielo.org.mx/scielo.php?pid=S1665-44202020000100004&script=sci_arttext
3. UNAM, «Plan libertador proclamado en la Sierra de Álica por los pueblos del Nayarit», original del 17 de enero de 1873. https://hmpi.historicas.unam.mx/index.php/fuentes/planes/plan-nayarit-1873
4. Secretaría de la Defensa Nacional, «19 de julio de 1873, fallece Manuel Lozada». https://www.gob.mx/defensa/documentos/19-de-julio-de-1873-fallece-manuel-lozada
5. Mario Aldana Rendón, *Manuel Lozada. Lucha por la tierra y la autonomía en Nayarit: 1850–1873*, Universidad de Guadalajara. https://publicaciones.udg.mx/gpd-manuel-lozada-9786075716619-655674d499ec7.html

En particular, **no** describir a Lozada de manera simplista como libertador universal ni villano inequívoco: su figura es objeto de interpretaciones historiográficas distintas y existen alianzas documentadas con conservadores e imperialistas.

## Visualización
Desde el Codespace, ejecutar \`git pull --ff-only\` y abrir en Remotion Studio \`TigreDeAlicaVertical\` o \`TigreDeAlicaHorizontal\`.

No renderizar una versión final hasta revisar el corte, resolver la duración de la locución y confirmar el retrato de archivo.
