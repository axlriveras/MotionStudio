# ¿Qué es un coordinador municipal de Morena y por qué tantos quieren serlo?

Producción solicitada el 6 de diciembre de 2026. Formato editorial vertical 1080×1920 a 30 FPS. Gancho aprobado; guion ajustado para explicitar la distinción entre la postura disidente de 2023 y la decisión mayoritaria del Tribunal. Duración determinada por la narración; objetivo alrededor de 90 segundos.

## Fuentes y verificación
- Convocatoria del CEN de Morena para Nayarit, aprobada el 6/10/2026, páginas 3, 7, 8: https://cdn.morena.app/cdn/websites_docs/33/479d9ac2-ee43-40b6-b204-939e209f92a2.pdf
- Meganoticias Tepic, 21/10/2026, al menos seis perfiles públicamente interesados (no equivale a registros aprobados): https://www.meganoticias.mx/tepic/noticia/se-suman-mas-aspirantes-a-la-coordinacion-de-morena-en-tepic/781267
- TEPJF, boletín 297/2023, 11/07/2023; SUP-REP-180/2023 y acumulado: https://www.te.gob.mx/front3/bulletins/detail/15174/0 . En el voto disidente de Janine Otálora aparece la expresión «simulación para evadir la ley». La mayoría confirmó que no se suspendiera el proceso y las medidas cautelares del INE; no fue una declaración de ilegalidad de la coordinación nayarita.
- No se afirma una infracción concreta ni se atribuyen motivaciones individuales a los registrados.

## Diseño
Paleta de la marca (fondo #f4f5f7, tinta #15161a, acento #ef3f52), tipografía editorial, doce escenas con diagramas SVG originales, calendario, cronologías y texto en movimiento. Nombre de la marca en tipografía sencilla, no se recrea logotipo no disponible. Sin fotos de políticos ni recreaciones que puedan confundirse con material documental. No se usan imágenes de terceros. Cada escena lleva una fuente o rótulo de análisis, con subtítulos guía. Fuentes completas arriba.

## Primer corte
Guion y storyboard: scenes.json. Voz sintética local de referencia (eSpeak NG, no voz definitiva), sin consumo de ElevenLabs. Los tiempos se calculan desde la duración real de cada fragmento; las frases subtituladas son aproximadas hasta tener alineación del locutor final. Exportación de prueba no productiva, no publicar como versión definitiva. Reemplazar voz guía con locución autorizada y revisar subtítulos, diseño y mezcla antes de publicar. No se genera audio de pago sin autorización expresa de esta producción. Los renders son artefactos temporales, no se versionan. No se altera la rama Panem ni main.

## Revisión de motion graphics — V2
Solicitud: animaciones más dinámicas y fluidas. Se conservan íntegros el guion, las referencias, la voz guía y los tiempos del primer corte para comparar la dirección visual sin otros cambios. Doce escenas con layouts específicos, máscaras tipográficas, entradas secuenciales, trazados SVG animados, microanimaciones, transiciones de cortinilla superpuestas sin alterar la pista de audio, subtítulos por frases con énfasis aproximado por palabra y barra de progreso global. No se presentan gráficos abstractos como material documental. No se consume ningún crédito de ElevenLabs. El workflow exporta doce fotogramas (uno por escena) y MP4 V2; validar visualmente antes de considerar aprobada la producción.

## V3 — Identidad oficial y ritmo compacto
El propietario adjuntó el PNG original «Nayarit en punto I Logo con texto.PNG» (5000 × 2686 RGBA). Se recortó únicamente el margen transparente y se vectorizaron los contornos del archivo, conservando proporciones y siluetas de símbolo y letras. El SVG transparente se guarda en identity y se utiliza en cabecera y cierre. En fondos oscuros se presenta como versión blanca monocromática para legibilidad. No se sustituye por texto tipográfico. Se condensó la narración de las doce escenas sin cambiar el sentido, fuentes ni distinción entre voto disidente y resolución. El texto exacto para la generación manual de voz está en narration.txt; el corte automático V3 todavía usa la voz guía local, sin cargos. Se requiere iniciar manualmente el workflow de ElevenLabs desde main con una voz autorizada para esta producción y conservar la toma y alineación para el montaje definitivo. No modificar main ni Panem.
