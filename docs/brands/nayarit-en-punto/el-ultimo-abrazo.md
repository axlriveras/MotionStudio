# El último abrazo — Expediente 001
Marca: Nayarit en Punto. Composición: NEPElUltimoAbrazo. Vertical 1080×1920, 30 fps, 130 s provisionales. Dirección aprobada: gancho con Tepic en la primera frase, misterio cinematográfico, sin atribuir hechos sobrenaturales ni culpabilidad. El guion aprobado está dividido íntegramente en plan.json; texto en pantalla es editorial, no subtítulos sincronizados.

## Verificación editorial (7 de diciembre de 2026)
- Hallazgo del 4 de noviembre, posición de abrazo y bodega: https://nayarit.tv/articulo/hallan-a-pareja-de-adultos-mayores-de-origen-aleman-sin-vida-en-fraccionamiento-de-tepic
- Vecinos refieren aproximadamente doce días sin verlos (no afirmar doce días exactos desde el fallecimiento): https://nayaritnoticias.com/2026/11/04/en-su-casa-los-encontraron-en-estado-de-descomposicion-y-abrazados/
- Edades, nacionalidad y fecha: https://www.jornada.com.mx/noticia/2026/11/05/estados/hallan-muertos-a-pareja-de-adultos-mayores-de-origen-aleman-en-vivienda-de-tepic
- Líneas de investigación, intoxicación y peritaje solicitado: https://reporteros.mx/index.php/2026/11/09/investigan-como-homicidio-o-suicidio-la-muerte-de-dos-adultos-mayores-en-lomas-del-encanto/
- Fiscalía: documentos, ausencia de señales de saqueo/ingreso forzado, cuerpos no reclamados a esa fecha y contacto consular: https://consentidocomun.mx/investiga-fiscalia-de-nayarit-como-posible-homicidio-la-muerte-de-dos-adultos-mayores-alemanes-en-tepic/
No se localizó resolución posterior en la consulta del 7 de diciembre. Confirmar directamente con Fiscalía antes de publicar y actualizar fecha de corte; no presentar ausencia de cobertura como confirmación de que el expediente sigue abierto. Los reportes iniciales difieren en la descripción de la habitación; se atribuye bodega a Nayarit.tv. No identificar ubicación exacta ni presentar mecanismos de intoxicación.

## Assets y producción
- Gráficos SVG originales, deterministas. Las arquitecturas son ilustraciones señalizadas, no fotografías ni reconstrucciones fieles del inmueble; sin imágenes de víctimas, documentos falsos o escenas explícitas. Fichas editoriales no son documentos oficiales.
- Marca oficial: LogoPaper y PNG existente, sin recoloración.
- Sin fotografía periodística/licencia verificada: no incorporada; sustituir ilustraciones por material autorizado cuando esté disponible.
- Voz: pendiente de grabación/ElevenLabs y autorización de consumo. La prop opcional narrationSrc admite archivo local bajo public/; la voz final aún no se ha generado; la prueba de ritmo utiliza una voz sintética offline, no publicable. Ajustar cortes y crear subtítulos tras obtener marcas reales.
- 20 intervalos consecutivos, sin solapamiento; control de continuidad al construir plan. Hay recurrencia intencional de umbral/pasillo (hallazgo y pregunta), fichas y ramas de investigación. Revisar variedad y no repetir imágenes en versión final.
- Entorno de edición sin DNS/checkout ni dependencias Remotion. No se realizó Studio local. El primer CI confirmó TypeScript y plan; el primer render falló por un nombre de Folder con espacios, corregido en esta rama. La nueva revisión remota está pendiente de verificar. La rama es primer montaje visual editable, no exportación final ni aprobación editorial. 
## Revisión
npm run film:plan -- src/brands/nayarit-en-punto/projects/el-ultimo-abrazo/plan.json
npm run typecheck
npm run still -- NEPElUltimoAbrazo out/el-ultimo-abrazo/frame.png --frame=150
npm run dev
Tras grabar: render:social, media:verify y film:review. No incorporar renders finales a Git.

## Segunda iteración del montaje
- Redistribución a 20 planos, 130 s; se separan el aviso vecinal y el cierre para evitar frases de más de 220 ppm. Cadencia estimada ahora 75–156 ppm por plano; no es una alineación de voz real.
- Ventana, umbral final y pregunta de cierre con gráficos originales y grano/vignette. Sin fotografías falsas ni recreaciones de personas.
- `node src/brands/nayarit-en-punto/projects/el-ultimo-abrazo/generate-guide.mjs` crea localmente dos WAV (espeak-ng/espeak offline y ambiente procedural), tiempos y props de Remotion. No API, ni muestras musicales, ni claves. El audio generado se excluye de Git. Instalar el sintetizador local si no existe. La marca de locución guía identifica el MP4 de revisión; no publicar. La locución definitiva requerirá voz autorizada y realineación.
- Actions de PR genera el MP4 de apertura, fotogramas, timings y corte guía de baja resolución. No se afirma render exitoso hasta revisar el resultado del job ni aprobación estética hasta inspeccionar el artefacto.

## Tercera iteración: placas 3D
- Cinco placas originales de exterior, ventana y pasillo/umbrales mediante ray casting de geometrías, luces, sombras y texturas procedurales. No se utilizaron fotografías ni reconstrucciones verificadas del domicilio.
- El generador `node src/brands/nayarit-en-punto/projects/el-ultimo-abrazo/generate-plates.mjs` escribe PNG de 540×960 en la carpeta temporal del proyecto. Se comprobó la generación local y se revisaron visualmente las placas. Esta resolución es de prueba, no de entrega final.
- `generate-guide.mjs` activa las placas automáticamente cuando todas existen; el montaje usa cámara digital y rotula las escenas ilustrativas. Ejecutar ambos generadores antes de usar `--props=out/nep-expediente-review/guide-props.json`.
- Render anterior (17 planos sin audio) corregido y comprobado: https://github.com/axlriveras/Remotion/actions/runs/47947832170. Se inspeccionaron nueve fotogramas y se observó exceso de fichas y geometría plana; el corte 3D con locución guía aún requiere render y QA. No confundir esta prueba con la versión final.

## Cuarta iteración: tablero físico y firma de marca
- Solicitud del propietario: inicio con cámara acercándose a un tablero de investigación iluminado por un foco colgante, hilos conectados y logo sin fondo blanco. `InvestigationBoard.tsx` implementa el escenario 2.5D en SVG, con corcho, marco, papeles, sombras, hilos, chinchetas, cono de luz y polvo. El recorrido de 750 frames (25 s) comparte coordenadas y cámara entre gancho, ausencia y fecha. La voz comienza con Tepic; no se inserta intro de marca.
- Se regresa al mismo tablero en indicios, causa, líneas, estado y recapitulación. Los hilos conectan datos de la cronología, no a presuntos responsables. La imagen arquitectónica es una ilustración procedimental señalizada; el mapa propuesto se sustituye por una ficha de ubicación para no inventar geometría cartográfica. No hay imágenes de víctimas ni documentos apócrifos.
- Se elimina LogoPaper de esta producción; la firma final usa el PNG oficial con máscara alfa original y tratamiento monocromático blanco exclusivamente en este proyecto. No se modifica el archivo maestro ni otras composiciones. El propietario aprobó la dirección de firma clara sin caja sobre fondo oscuro.
- La pista guía añade zumbido de lámpara procedimental en los primeros 25 s. Voz definitiva, escucha y ajuste fino pendientes. El corte anterior renderizó los 3900 cuadros y el MP4, pero el job falló por no encontrar ffprobe en PATH; se corrige usando media:probe del estudio y subiendo el MP4 antes de comprobarlo. El nuevo recorrido exige revisión visual y técnica propia.

## Quinta iteración: variedad de montaje y red física de hilos
- Revisión del corte real v4: se observaron hilos atravesando texto, fichas demasiado uniformes, pasillos similares y un titular fuera de encuadre. Se remodeló el tablero con recortes, hojas superpuestas, cinta, clips, 12 marcas de ausencia y hilos tensados bajo los papeles con anclajes en corredores libres. No se incorporó un mapa ficticio ni se generaron imágenes de víctimas.
- La apertura se reduce a 540 frames (18 s), seguida de calendario de noviembre de 2026. Se retorna al tablero solo para indicios y recapitulación. `CaseMontage.tsx` aporta 12 composiciones editoriales: calendario, identificación, macro de papel, pregunta, recorte de prensa, causa, distinción de circunstancias, hipótesis simétricas, seguimiento consular, cronología, pregunta final y firma. Se eliminan barras y encabezados repetidos de los planos de ambiente. Se reemplazan dos pasillos por ilustraciones 3D de una calle nocturna y una puerta en detalle.
- Se modifica la mezcla guía con ganancia por RMS activo, saturación suave, ducking y efectos procedurales de papel. Medición local del MP4 v4: media -27.6 dBFS y pico -6.1 dBFS (volumedetect); la nueva mezcla debe medirse de nuevo. Voz sintética guía, no publicable; sin consumo de servicios de pago.
- Render v5 a 540×960 para revisión, manteniendo composición maestra 1080×1920. Se extraen 24 fotogramas del corte codificado. Mantener PR en borrador hasta inspección del nuevo render y revisión de voz, fuentes, derechos y actualización del caso. Las placas son ilustraciones, no fotografías del inmueble real.

## Sexta iteración: tablero tridimensional (opt-in)
- La V5 permanece como corte de respaldo validado por CI y exportado: https://github.com/axlriveras/Remotion/actions/runs/47955638473, commit 74f4928c470a3670c1a27db1f1ff9f76be99150e. La apertura 540×960 tuvo medición local de −17.1 LUFS y pico −4.4 dBFS; no confundir con revisión de toda la mezcla.
- Se aplicaron las skills ai-film-studio, cinematic-direction, advanced-motion-design y component-catalogs. Se reutiliza `src/shared/cinematic/three.tsx` (ThreeStage con sombras opcionales) y `CinematicGrade`. Sin añadir dependencias ni cambiar versiones.
- `BoardThree.tsx` usa geometría 3D de tablero, papeles, marco, lámpara, tubos de hilo, chinchetas, clips, texturas procedimentales CanvasTexture, iluminación y sombras WebGL. Cámara perspectiva determinista en espacio 3D, foco en fichas; enfoque selectivo simulado por capas de textura, no un pase óptico de profundidad de campo. Polvo y rótulos en capa SVG. La ilustración de vivienda es genérica, no evidencia ni fotografía. Los hilos unen datos, no responsables.
- `board3d:true` activa las tres tomas de tablero en la composición existente; el valor por defecto conserva V5. La V6 se somete primero a prueba técnica 3D y ocho fotogramas reales, después a un render de apertura de 25 s a 540×960 con GL angle. El corte completo V6 solo se debe exportar tras revisión visual y ajuste del nuevo escenario. No se instaló ComfyUI ni se llamaron proveedores de pago; se requiere todavía voz autorizada, QA de audio y revisión editorial. 

## V6.1 — revisión del primer render 3D
- La primera prueba real de WebGL falló con `angle` por falta de contexto gráfico en CI; la selección de `swangle` resolvió el problema sin cambiar dependencias. Prueba aprobada y apertura de 25 s (360×640, H.264/AAC): https://github.com/axlriveras/Remotion/actions/runs/47957670702, commit 9419d442661f32615029a6a4ad4f6ef904d8db85. Se inspeccionaron los fotogramas 15, 150, 330 y 510: fichas legibles, conexiones libres de titulares en las vistas revisadas, pero lámpara pequeña y exceso de espacio oscuro inferior. Medición del MP4: −17.1 LUFS integrados y pico de −4.4 dBFS.
- Se reajustó la pose inicial y se amplió la lámpara con un halo simulado, materiales menos especulares, luz de relleno y utilería de mesa. Se conserva el tablero 3D opt-in y la versión V5 de respaldo. La profundidad de campo sigue siendo simulada; no se ha añadido postprocesado externo.
- CI prepara siete fotogramas de las tres apariciones del tablero y el cierre, luego renderiza el corte completo de 130 s a 540×960 por software, extrae la apertura de 25 s y aplica film:review. El informe automático no sustituye la inspección del render V6.1. Se mantiene sin fusionar hasta verificarlo visualmente. Locución sintética provisional; no publicar.
