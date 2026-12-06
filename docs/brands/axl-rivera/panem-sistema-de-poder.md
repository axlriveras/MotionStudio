# ¿Cómo funciona el sistema de poder de Panem?

**Marca:** Axl Rivera. **Proyecto:** panem-sistema-de-poder. **Estado:** guion base y voz de apertura aprobados; apertura híbrida real renderizada, revisión artística pendiente. **Formato:** vertical 1080 × 1920, 30 fps. **Alcance:** ensayo cinematográfico, sin límite artificial de un minuto. Guion narrativo de 1186 palabras; duración estimada 7.7–8.8 min a 135–155 palabras/min, más pausas. No es duración final.

## Estado vigente y continuidad

Consultar [docs/continuidad.md](../../continuidad.md) antes de retomar. La composición activa es ARPanemApertura (PanemHybridOpening.tsx), 1080×1920 a 30 fps, 32 s. Los nueve recursos ya están en Git y el render real pasó CI. No volver a importar el ZIP, generar la voz rechazada ni seguir las instrucciones históricas de la primera animática. La apertura V4 sustituye el primer párrafo del guion base en montaje; su texto vigente está en `opening-voice-v4.txt`. El resto de este documento conserva la investigación y el historial de decisiones.

## Tesis y enfoque

Panem depende materialmente de los distritos que domina. El ensayo explica esa contradicción mediante economía extractiva (categoría de análisis), fragmentación, coerción, teselas, Juegos y propaganda. No se presenta como una explicación definitiva de todos los regímenes políticos reales. No revelar el desenlace de Amanecer en la cosecha.

## Guion de narración — revisión editorial

Se conserva el argumento y estructura aprobados; se incorporan agentes de la paz, ejemplo numérico canónico y la distinción entre historia oficial y hechos. Texto propio en español, sin reproducir diálogos literales. Las referencias no se leen en voz alta.

En el universo de Los juegos del hambre existe una contradicción. El Capitolio necesita a los distritos para alimentarse, obtener energía, fabricar tecnología y mantener su infraestructura. Sin embargo, son esos mismos distritos quienes viven sometidos a su autoridad. ¿Cómo consigue una ciudad dominar a quienes producen lo que necesita para sobrevivir? La respuesta está en cómo Panem organiza su territorio, distribuye sus recursos y controla la percepción de sus habitantes.

Para entenderlo, debemos regresar al origen de Panem. Según la historia que el Capitolio cuenta cada año durante la cosecha, una sucesión de catástrofes, crisis ambientales y guerras por los recursos dio lugar a una nueva nación en el territorio de la antigua Norteamérica. Surgió una capital rodeada por trece distritos. Pero esa estructura acabó en una guerra civil conocida como los Días Oscuros.

Después de derrotar a doce distritos, el gobierno anunció la destrucción del decimotercero. El Tratado de la Traición estableció un nuevo orden y los Juegos del Hambre pasaron a ser su ritual anual. Conviene distinguir aquí lo que el Capitolio cuenta sobre su propia historia de lo que sabemos como lectores: esa versión oficial también forma parte de la propaganda.

La primera pieza del sistema es económica. Los distritos están especializados. El tercero fabrica tecnología; el quinto produce energía; el sexto se dedica al transporte; el undécimo, a la agricultura; y el duodécimo, a la extracción de carbón. Una red productiva sostiene al país, pero producir un recurso no equivale a controlar su distribución.

Pensemos en el Distrito Doce. Katniss describe una comunidad minera en la que muchas familias tienen dificultades para comer y la electricidad es intermitente. Esa escasez contrasta con la abundancia que vemos en el Capitolio. Podemos interpretar esta relación como una economía extractiva: el centro del poder se beneficia de la producción de la periferia sin que esa prosperidad llegue de la misma manera a quienes trabajan allí. No conocemos su producto interno bruto ni sus presupuestos; lo que la novela muestra son las condiciones de vida y la distribución desigual de los recursos.

La segunda pieza es la fragmentación. Los distritos no ocupan la misma posición en el sistema. El primero produce artículos de lujo para el Capitolio. El segundo está vinculado a la construcción y a sus estructuras militares. En los distritos uno, dos y cuatro es habitual que algunos jóvenes entrenen para participar en los Juegos. En otros, ser seleccionado es una amenaza que la familia no puede evitar.

No significa que todos los habitantes de un distrito privilegiado apoyen al gobierno. Significa que existen incentivos y condiciones distintos. Una sociedad dividida por su posición económica y territorial tiene más dificultades para desarrollar intereses comunes.

Esa fragmentación también se mantiene mediante la fuerza. Los agentes de la paz hacen cumplir las leyes del Capitolio en los distritos. La novela abre con Katniss viviendo junto a una cerca que delimita el Distrito Doce y cazando fuera de ella, algo prohibido. Incluso teme que una conversación privada sobre el gobierno pueda llegar a oídos de las autoridades. No es solo una economía desigual: existe una estructura que limita la autonomía de las personas.

Pero hay un mecanismo todavía más revelador: las teselas. A los doce años, cada joven entra una vez en el sorteo de la cosecha; a los trece, dos veces, hasta llegar a siete participaciones obligatorias a los dieciocho. Quienes necesitan alimentos pueden añadir entradas a cambio de una ración anual de cereal y aceite para sí mismos o para familiares. Las entradas adicionales se acumulan.

Veamos el caso de Katniss. A los doce años tenía cuatro papeletas: una obligatoria y tres por las raciones de su hogar. A los dieciséis, después de solicitar esas raciones cada año, tenía veinte. Una joven de esa misma edad que nunca necesitó teselas tendría cinco. Cuatro veces más papeletas en el mismo sorteo, sin que eso permita calcular la probabilidad absoluta sin conocer el número total de entradas.

Las reglas parecen iguales para todos, pero las circunstancias económicas cambian la exposición al riesgo. Además, la necesidad de sobrevivir divide a las propias comunidades. En vez de que todos miren hacia quienes diseñaron el sorteo, algunos terminan resentidos con quienes nunca tuvieron que solicitar ayuda.

Esto nos lleva a la tercera pieza: los Juegos del Hambre como institución política. Después de la guerra, cada uno de los doce distritos sometidos debe aportar, en una edición ordinaria, una chica y un chico de entre doce y dieciocho años. Veinticuatro tributos. El gobierno convierte el castigo colectivo en un espectáculo que todo el país debe presenciar.

Desfiles, entrevistas, patrocinadores y retransmisiones transforman a los tributos en figuras públicas. El vencedor recibe una vida materialmente privilegiada, y su distrito obtiene recompensas alimentarias. Incluso las comunidades que sufren la imposición de los Juegos tienen motivos para desear que gane su representante. El mismo acontecimiento funciona como entretenimiento, amenaza y distribución selectiva de recursos.

El nombre de Panem remite a una expresión de la Roma antigua: panem et circenses, pan y circo. En su décima sátira, Juvenal criticaba que una población antes implicada en la vida política terminara concentrando sus deseos en el sustento y el espectáculo. No es una equivalencia histórica exacta entre Roma y Panem, pero permite entender el contraste de la saga. En el Capitolio, los Juegos son entretenimiento. En los distritos, una amenaza y una oportunidad desesperada de conseguir recursos.

La cuarta pieza es el control de la información. El Capitolio no solo organiza los Juegos. También controla cómo se presenta la competición: qué imágenes se emiten, qué historias se cuentan y cómo se interpreta lo que ocurre. La capacidad de editar una transmisión permite que un acontecimiento tenga un significado para quienes lo vivieron y otro para quienes lo vieron en pantalla.

Suzanne Collins explica que, al escribir Amanecer en la cosecha, retomó una pregunta del filósofo escocés David Hume: ¿cómo es posible que una minoría gobierne a una mayoría? Para Hume, hasta un gobierno que posee un ejército necesita que quienes ejercen y obedecen su autoridad tengan ciertas creencias sobre la legitimidad o conveniencia de ese orden. Collins vincula esa idea con la propaganda y la percepción de que las instituciones son inevitables.

Por eso resulta tan importante repetir los Juegos. Cuanto más lejos queda la guerra, menos personas recuerdan directamente sus consecuencias. El ritual televisado renueva la versión oficial del pasado y ofrece al gobierno una justificación para el presente. En el universo de la saga, la violencia y la edición de la realidad se refuerzan mutuamente.

Pero toda esta estructura contiene una gran contradicción. El Capitolio necesita a las personas que mantiene subordinadas. Necesita su energía, su alimento, su tecnología y su trabajo. Su superioridad militar no elimina esa dependencia. La autoridad parece concentrada en una ciudad, mientras que buena parte de las capacidades materiales que la hacen posible están repartidas por el territorio.

Esta es la pregunta más interesante que plantea Los juegos del hambre. No solamente cómo una dictadura consigue mantenerse en el poder, sino cómo una sociedad llega a considerar inevitable un orden que, en realidad, depende de ella para seguir existiendo.

## Fuentes y verificación

| Fuente | Qué sustenta | Límite |
| --- | --- | --- |
| [Collins, Los juegos del hambre, cap. 1 (extracto oficial de Scholastic)](https://www.thehungergames.com/assets/pdf-books/HungerGames_excerpt_ch1.pdf) | pp. impresas 4–6, 13–14, 18–19: cerca, escasez, censura cotidiana, teselas, cosecha, relato oficial, recompensas. A los 16 años Katniss tiene 20 papeletas; sin teselas, 5. | No confundir proporción de papeletas con probabilidad absoluta de selección. El relato del alcalde representa la versión oficial del Capitolio. |
| [Glosario oficial](https://www.thehungergames.com/glossary) | Distritos, agentes de la paz, tributos profesionales de 1, 2 y 4, arena, cosecha, Tratado de la Traición. | No aporta PIB, población total, distribución exacta de riqueza ni fronteras verificables. |
| [Scholastic, lista de distritos](https://www.scholastic.com/content/dam/scholastic/kids/pdf/SOTR_Digital%20Activities.pdf), p. 2 del PDF | Actividad económica de los doce distritos; el 2 se describe como construcción y fortificación, vinculado a agentes de la paz. | No inferir porcentajes de producción. |
| [Suzanne Collins, entrevista Scholastic de 2025](https://www.suzannecollinsbooks.com/sunrise_on_the_reaping_scholastic_interview.htm) | Influencia de Hume, sumisión, propaganda, repetición del ritual, edición televisiva y paso del tiempo. | La entrevista tiene spoilers; el guion no revela sus desenlaces. |
| [Hume, Of the First Principles of Government](https://www.cambridge.org/core/books/abs/hume-political-essays/of-the-first-principles-of-government/BBE92D869625F80C032C0E85135C8041) | Papel de opinión, interés y autoridad, incluso entre quienes ejercen la fuerza. | Tesis del autor, no ley empírica universal. |
| Juvenal, Sátira X, versos 77–81 ([texto y traducción](https://38thscroll.com/texts/juvenal-satire-10-77-81)) | Origen y contexto de panem et circenses. | Analogía interpretativa, no identidad histórica. |

## Dirección visual

- Estética propia de expediente documental: grabado geométrico, tinta y papel, contraste entre marfil y carbón, rojo como énfasis y no como ornamentación.
- Paleta: #141414 (carbón), #E4DDCB (papel), #9E2226 (rojo), #B39A64 (latón), #777872 (gris).
- Tipografía de partida: serif editorial de sistema + sans y monoespaciada de apoyo. No constituyen identidad definitiva de Axl Rivera. Usar jerarquías grandes y zonas seguras; reservar la parte inferior para subtítulos.
- Ilustraciones originales mediante SVG/React, no fotogramas, rostros de actores, emblemas oficiales ni banda sonora de la película. La silueta urbana es conceptual, no una reproducción del Capitolio. Mapas sin fronteras inventadas; representar relaciones mediante esquemas sin ubicación geográfica cuando no haya mapa de referencia licenciado.
- Narración: español de México, masculina, cercana, reflexiva, no tráiler ni comercial. Voz seleccionada por Axl directamente en ElevenLabs: Voice ID `vFfadXv092ei40kxCwlq`. Modelo de síntesis: `eleven_multilingual_v2`. La elección es específica de esta producción; no fija una voz global ni valida aún el acceso por API. Música/ambiente únicamente originales o licenciados; no iniciar servicios de pago automáticamente.

## Storyboard por capítulos (duración provisional, ajustar a voz)

| Capítulo | Tratamiento visual | Concepto que debe quedar claro |
| --- | --- | --- |
| Apertura | Ciudad monumental en grabado, flujo de recursos, diagrama centro-periferia, tres conceptos en tipografía cinética | Dependencia económica frente a concentración de autoridad |
| Origen | Mapa esquemático del continente sin fronteras de distritos, línea temporal, 13 → 12 bajo gobierno según relato oficial | Guerra y legitimación mediante relato oficial |
| Economía | Catálogo de sectores 03, 05, 06, 11, 12; ilustración de mina, red eléctrica, transporte y agricultura; flujos cualitativos | Producir no equivale a distribuir |
| Fragmentación y fuerza | Dos composiciones contrapuestas de condiciones materiales; cerca, vigilancia y documentación; sin emblemas oficiales | Incentivos diferentes, restricciones y coerción |
| Teselas | Papel, urna y contadores 1 → 4, luego 5 frente a 20; etiquetas de edad y ración | Desigualdad de papeletas, no probabilidad absoluta |
| Juegos | 12 pares de siluetas abstractas, arena esquemática y pantalla; contraste premio/amenaza | Castigo convertido en espectáculo e incentivo |
| Pan y circo | Grabado original de anfiteatro, corte por forma a pantalla, contraste público capital/distritos | Doble función del espectáculo |
| Información | Cinta de edición, dos encuadres del mismo símbolo, titulares ficticios identificados como ilustraciones; Hume en tipografía | La percepción sostiene la autoridad junto con la fuerza |
| Cierre | Red dependiente del trabajo de los distritos, desvanecimiento del centro | La paradoja inicial resuelta |

### Animática de apertura — 30 segundos, sin narración todavía

| Tiempo | Acción | Diseño y movimiento |
| --- | --- | --- |
| 00:00–00:05 | Panem / contradicción | Ciudad abstracta monumental, sol rojo, grabado y parallax sutil |
| 00:05–00:15 | Recursos | Cuatro paneles ilustrados (alimento, energía, tecnología, carbón); pulsos hacia la autoridad |
| 00:15–00:24 | Paradoja | 12 nodos de producción, centro de autoridad, trazos de flujo cualitativo; texto PRODUCIR ≠ GOBERNAR |
| 00:24–00:30 | Pregunta | Composición tipográfica, recursos / fuerza / información |
 
No es una prueba sonora ni un resultado definitivo. La duración de cada plano y su corte deben reajustarse con marcas temporales reales; no se inventan subtítulos sincronizados. La composición usa módulos compartidos de movimiento y textura junto con SVG específico del proyecto. Las formas geométricas se generan por código; las cuatro escenas están declaradas explícitamente en la secuencia para edición. No se ha abierto Studio local en este entorno. Revisar fotogramas y animática antes de pasar al montaje completo.

## Próxima puerta de producción: audio

Axl seleccionó la voz `vFfadXv092ei40kxCwlq` directamente en ElevenLabs. No es necesario listar la biblioteca para elegirla. En [ElevenLabs - Audio y voces](https://github.com/axlriveras/Remotion/actions/workflows/elevenlabs.yml), ejecutar desde main con `operation=voice`, `voice_id=vFfadXv092ei40kxCwlq`, `search` vacío y `text` igual al contenido de `opening-voice.txt`. Marcar `allow_paid=true` solamente al autorizar el consumo y el envío del texto al proveedor. La ejecución manual probará el acceso real al Voice ID y la clave. El texto es propio, 478 caracteres; no estimar como consumo real. Descargar MP3 y tiempos, verificar crédito y duración, revisar fonética de Panem, Capitolio, teselas y nombres de autores. Si se aprueba, producir por capítulos con el mismo Voice ID y parámetros, respetando el máximo de 5000 caracteres por solicitud. Ajustar timing a la voz y añadir diseño sonoro y subtítulos reales. No se ha usado API de pago para esta animática.

## Recursos y derechos

Solo gráficos SVG originales y fuentes de sistema en el prototipo; no archivos de terceros, música ni voces generadas. Referencias de canon son bibliográficas, no activos visuales. Si se incorporan imágenes/clips/música externos, registrar autorización y licencia, además de la procedencia. Antes de publicación, revisar marca, términos de ElevenLabs y licencia de Remotion.

## Revisión

Composición: ARPanemApertura. Abrir con npm run dev; [CI de la primera revisión aprobada](https://github.com/axlriveras/Remotion/actions/runs/47698836439); [fotogramas de control generados](https://github.com/axlriveras/Remotion/actions/runs/47698821548). Queda pendiente la inspección visual y sonora de los archivos. No publicar ni fusionar como versión final sin verificación visual y sonora.

### Primera generación real de voz y sincronización

[ElevenLabs run 47699999546](https://github.com/axlriveras/Remotion/actions/runs/47699999546) completada correctamente. Archivo `elevenlabs-voice` (artifact 16009025587): voz seleccionada, Multilingual V2, 478 caracteres, 71 palabras, último final 34226 ms. FFprobe: MP3 mono, 44.1 kHz, 34.272653 s. Se descargaron e inspeccionaron los cuatro fotogramas de la animática anterior; composición legible pero preliminar, aún no equivale al estilo definitivo. No se ha escuchado el audio de forma humana ni verificado el consumo real de créditos.

Nueva composición: 1050 frames (35 s), cortes 151, 432 y 769 según la narración. Los subtítulos provienen de words.json, sin transcripción adicional; las ilustraciones y los rótulos se ajustan a los tiempos. Voz a 0.86 de ganancia para dejar margen a una mezcla posterior. No hay música ni SFX todavía. El workflow temporal recupera el ZIP de la ejecución ya autorizada y valida hashes antes de renderizar; no llama a ElevenLabs. El ZIP expira el 9 de diciembre de 2026; guardar una copia local. Para Studio local, extraer el ZIP y ejecutar `node src/brands/axl-rivera/projects/panem-sistema-de-poder/prepare-opening.mjs <carpeta> out/props.json` (crear out/ previamente). Usar `npm run dev -- --props=out/props.json` o render con los props. Sin ellos, la composición se puede previsualizar muda. No se versiona el MP3 antes de la aprobación de audio. No fusionar el workflow temporal ni publicar la prueba.

### Aprobación de dirección vocal — Eleven v4 (6 de diciembre de 2026)

El propietario rechazó la primera narración de Multilingual V2 por pausas poco naturales y falta de expresividad. Posteriormente aprobó una generación hecha directamente en ElevenLabs con la siguiente configuración visible en sus capturas:

- Voz: George - Spanish Friendly Narrator (Voice ID previamente aportado: `vFfadXv092ei40kxCwlq`; confirmar que corresponde a esa voz al automatizar).
- Modelo: Eleven v4 (`eleven_v4`). Estabilidad 0.50, similitud 0.75, intensidad de clonación 0.00; idioma automático; MP3 44.1 kHz / 128 kbps.
- Texto revisado guardado en `src/brands/axl-rivera/projects/panem-sistema-de-poder/opening-voice-v4.txt`, con la etiqueta `[curious]` en la pregunta. Mantener frases naturales, énfasis selectivo y evitar pausas artificiales. Conservar la profundidad editorial del guion de 1186 palabras al adaptar el texto a voz.
- El resultado aprobado es la toma de referencia; no regenerarla automáticamente. La síntesis no es determinista y los mismos ajustes no garantizan una toma idéntica. Pendiente recibir el MP3 exacto aprobado, alinear palabras al nuevo audio y recalcular los cortes. No reutilizar las marcas de tiempo del V2. Las etiquetas de dirección no deben aparecer en subtítulos.
- La implementación actual de GitHub Actions utiliza Multilingual V2; la selección de v4 y los parámetros por solicitud requieren adaptación y validación antes de nuevas llamadas de pago. No modificar la configuración global de la voz o la cuenta. Fuentes: [Eleven v4](https://elevenlabs.io/docs/es/overview/capabilities/text-to-speech/eleven-v4), [etiquetas de audio](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-audio-tags-work-with-eleven-v3-and-v4).
- El [render de revisión anterior](https://github.com/axlriveras/Remotion/actions/runs/47700267641) y su CI finalizaron correctamente, pero usan la voz rechazada; no son la versión aprobada. No se ha escuchado ni inspeccionado el nuevo MP3 desde el repositorio. No se han realizado llamadas de pago adicionales por el agente.

### Importación de la toma V4 aprobada

El MP3 adjunto por Axl fue inspeccionado: 516816 bytes, mono 44.1 kHz, 128 kbps, duración 31.242438 s. Se verificó SHA-256 del archivo y de los paquetes MP3. La apertura se ajusta a 960 frames / 32 s, manteniendo la voz intacta. Las pausas largas medidas alrededor de 3.5–4.23, 10.89–11.54 y 22.37–23.35 s permiten un montaje preliminar con cortes a frames 116, 336 y 686. Son cortes basados en silencios, no marcas por palabra. Se ajustan los gráficos a alimentos, energía y tecnología, y a economía, instituciones e información según el guion V4. Los tiempos de entrada de esos rótulos son aproximados hasta recuperar la alineación.

La integración de recuperación de tomas aprobadas se desarrolla en PR #5. La solicitud exacta de recuperación se guarda en `recovery-request.json`, sin secretos; requiere Historial: Leído. No se regenera el audio ni se realiza una alineación pagada. `prepare-opening.mjs` acepta únicamente el archivo aprobado o el mismo flujo MP3, comprueba las palabras contra el texto hablado (sin etiquetas), y calcula cortes y señales de animación a partir de las marcas cuando estén disponibles. Si no hay marcas, no muestra subtítulos. `recovery-run.json` contiene inicialmente runId=0: el workflow de revisión genera una animática muda y no recupera audio rechazado. Tras una recuperación exitosa, indicar el runId para activar el audio y las marcas. El render de revisión usa escala 0.5; la composición sigue siendo 1080×1920. Para montaje local, colocar el MP3 aprobado como narration.mp3 en una carpeta, usar `node src/brands/axl-rivera/projects/panem-sistema-de-poder/prepare-opening.mjs <carpeta> out/props.json`. No hay llamadas externas desde el render. El audio V2 y su artefacto se mantienen únicamente como evidencia histórica, no como recurso del nuevo corte.

### Recuperación real de Eleven v4 — 2026-12-06

Axl habilitó Historial: Leído. La consulta estricta inicial no encontró la toma ([run 47702070309](https://github.com/axlriveras/Remotion/actions/runs/47702070309)); una segunda búsqueda GET limitada a seis minutos y al texto aprobado confirmó dos tomas y recuperó exactamente el archivo adjunto ([run 47702158994](https://github.com/axlriveras/Remotion/actions/runs/47702158994), artifact 16009414048). SHA-256 completo coincidente: `738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748`. Modelo reportado por el historial: `eleven_v4_exp_baseref_fixed_zeta` (variante interna, no usar como ID de síntesis). El historial no proporcionó alineación utilizable: wordCount=0, alignmentStatus=unavailable. No se efectuaron nuevas síntesis ni llamadas de alineación. La composición de revisión se alimenta de la toma exacta mediante recovery-run.json, sin subtítulos hasta contar con tiempos reales. No afirmar sincronía por palabra, ni sustituirla con tiempos del V2. Una alineación forzada (local o proveedor autorizado por el propietario) sigue pendiente. Guardar el artefacto antes de su expiración. Las ramas auxiliares de recuperación son temporales y no se fusionan.

### Rediseño cinematográfico/editorial

El propietario eligió la dirección híbrida y pidió continuar. Se desarrollaron cuadros de estilo originales y una prueba de apertura de seis planos con la toma V4, con recursos fotográficos independientes, papel, tipografía condensada y motion graphics. Ver [dirección artística](panem-direccion-artistica.md) para especificaciones, tiempos, procedencia y puerta de aprobación. El corte local de revisión se verificó como H.264/AAC, 720×1280, 30 fps, 32 s; no es todavía un render del nuevo componente Remotion ni una entrega final. El componente queda preparado sin registrar hasta que los activos estén disponibles. Alineación local: 79 de 80 palabras, falta revisión de una discrepancia. No se regeneró la voz.

### Apertura híbrida disponible en Studio

ARPanemApertura registra ahora el componente cinematográfico de seis planos con voz aprobada. El ZIP de recursos se importa en Codespaces con `npm run panem:studio`. Ver [guía de dirección artística y Codespaces](panem-direccion-artistica.md). La transferencia inicial de binarios al entorno queda a cargo del propietario; no hay llamadas a ElevenLabs ni nuevas dependencias npm. La verificación final con recursos reales sigue pendiente.

### Punto de control posterior a la integración de activos

El commit [40da30d](https://github.com/axlriveras/Remotion/commit/40da30d6045325b710975b7e122bc6d32d6e44c4) incorporó los nueve recursos aprobados. El [render real de Remotion](https://github.com/axlriveras/Remotion/actions/runs/47707233118) verificó todos los hashes y codificó 960/960 frames, MP4 vertical con voz; [CI](https://github.com/axlriveras/Remotion/actions/runs/47707236890) 38/38 pruebas. Esto reemplaza la instrucción anterior de transferencia manual. Para Studio basta actualizar la rama de producción y usar `npm run panem:studio`. Pendientes: revisión de Axl de la apertura real, resolver la discrepancia del alineador (79/80 palabras), captions definitivos, diseño sonoro y documental completo. No se ha fusionado PR #4 ni se han aprobado nuevas generaciones de voz. Ver [dirección artística](panem-direccion-artistica.md) y [continuidad](../../continuidad.md).

### Ajuste de montaje y subtítulos provisionales

Se recuperó la evidencia de 79 palabras de faster-whisper desde el artefacto 16010273054. La omisión detectada es «a» en «necesita a los distritos». Se añadieron opening-alignment-evidence.json y opening-captions.json al código del proyecto: 16 frases con texto editorial aprobado, límites de palabra observados y sin timestamps individuales inventados. La composición híbrida integra captions activables por prop y ajusta cortes e inicios de rótulos conforme a esas marcas. Pendientes: escuchar discrepancia, comprobar legibilidad y revisión artística del corte. El propietario pidió continuar desde ChatGPT/GitHub, sin depender de Codex. Ver continuidad.md. Sin nuevas llamadas a ElevenLabs.

### Reconocimiento inmediato de la saga

El primer plano identifica «LOS JUEGOS DEL HAMBRE» mediante un título editorial original y después revela «PANEM / El sistema de poder». Mantiene la toma de voz, captions, duración y cortes de la apertura. Ver dirección artística y continuidad. Se añaden fotogramas de control para comprobar el título y su transición; pendiente resultado del render.

### Emblema de la saga

A petición de Axl se incorporó la ilustración original del sinsajo de Tim O’Brien al primer plano. Fuente y derechos pendientes de revisión en `references/provenance.json`; ver continuidad y dirección artística. Se conserva el audio y los 32 segundos.

### Continuación: El origen del poder

El [capítulo 02](panem-capitulo-origen.md) adapta los dos párrafos del guion base a lenguaje oral de Eleven v4. ARPanemOrigen es la previsualización de 52 s provisional y muda, independiente de la apertura. Falta obtener y aprobar la nueva toma, producir recursos originales del capítulo y sincronizar; no es una versión final.

## Producción integral delegada

Consultar [plan integral](panem-plan-produccion.md) para textos de los capítulos restantes, inventario de placas originales y puerta de coste de voz. No equivale a activos generados.
