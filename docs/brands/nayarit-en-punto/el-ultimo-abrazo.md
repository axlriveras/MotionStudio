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
