# GeoEngine — piloto Ixtlán del Río

## Alcance y fuentes
Demostración solicitada por el usuario, marca provisional Axl Rivera. Referencia creativa: video de navegación urbana adjunto, 24.57 s vertical; lenguaje de mapas en perspectiva, ruta azul, tarjetas de información y acercamiento. No se copian marcas ni imágenes del video.
Destino de referencia: Plaza Principal, Hidalgo y Allende, Centro. Fuente: Secretaría de Cultura, México es Cultura, https://mexicoescultura.com/recinto/67812/plaza-principal-de-ixtlan-del-rio.html . Quiosco: https://sic.gob.mx/ficha.php?table=monumento_icahe&table_id=2512 . La geometría del quiosco es una interpretación propia, no un levantamiento arquitectónico.
No se obtuvieron las geometrías de OpenStreetMap: la conexión a Overpass y a OSM API no estaba disponible. La retícula urbana, tamaños de manzana, edificios, árboles, recorrido y alturas son sintéticos; se identifican explícitamente en pantalla. No utilizar para orientación ni publicar como cartografía real.

## Entrega
Composición AxlRiveraGeoEngineIxtlan: 1080x1920, 30 FPS, 750 frames, sin audio. Módulo compartido src/shared/geo:
- model.ts: modelo de datos, proyección local lon/lat a metros, rutas acumuladas, cámara determinista y ciudad ilustrativa.
- GeoEngine.tsx: geometrías extruidas, calles, vegetación, quiosco simplificado, ruta progresiva y overlays.
- scripts/geo-import.mjs: conversor offline de un GeoJSON con edificios/vías/parques/árboles y una ruta LineString suministrada por el usuario. No calcula rutas, no descarga nada.
- scripts/geo-engine.test.mjs: determinismo, rutas, proyección y cámara.
El prototipo visual de 25 s se generó fuera de Remotion con un rasterizador 3D de perspectiva por software (540x960, 24 FPS). No es evidencia de que el componente ThreeCanvas compile o renderice. No se incluyen medios exportados en Git. El diseño es deliberadamente ilustrativo.

## Uso con datos geográficos
Exportar legalmente GeoJSON de una zona pequeña y una ruta LineString verificada. Ejecutar con Node 22:
    node --experimental-strip-types scripts/geo-import.mjs map.geojson route.geojson local.json -104.37 21.035
Después importar ese JSON desde el proyecto y pasarlo a GeoEngine. Antes de publicar, ajustar name, source y attribution, comprobar la ruta y geometría contra fuentes, y tratar alturas faltantes como estimaciones. El importador usa proyección tangente local, radio máximo 10 km; no es apto para grandes regiones. Requiere polígonos válidos, no verifica topología ni sentido de calles. Si el origen es OSM, cumplir ODbL y conservar atribución visible © OpenStreetMap contributors (https://www.openstreetmap.org/copyright). El demo sintético no utiliza datos OSM.
## Validación
    npm run typecheck
    npm test
    npm run dev
    npm run still -- AxlRiveraGeoEngineIxtlan out/geo-preview.png --frame=450 --gl=angle
    npm run render:social -- AxlRiveraGeoEngineIxtlan out/geoengine-ixtlan.mp4 --gl=angle
    npm run media:verify -- out/geoengine-ixtlan.mp4 vertical
Revisar frames 0/149/150/239/240/450/569/570/749 y trayectoria completa. Verificación de Remotion/Three.js pendiente: no se dispone del árbol instalado de dependencias en el entorno de revisión. No se ejecutan Actions, servicios externos de pago ni instalaciones.


## GeoEngine v0.2 — cartografía y arquitectura
La composición original se mantiene. AxlRiveraGeoEngineIxtlanV2 añade fachadas por borde del polígono (ventanas, puertas, alféizares, cornisas y remates) mediante instancias, banquetas estimadas y luz más direccional. Los detalles de fachada y las alturas no etiquetadas siguen siendo ilustrativos, no levantamientos. En el modo OSM no se inserta el quiosco sintético ni se inventa su ubicación.
### Obtener la cartografía real, fuera del render
En Codespaces con Node 22 y conectividad:
    node scripts/geo-ixtlan.mjs --fetch
Alternativa offline:
    node scripts/geo-ixtlan.mjs --input /ruta/overpass.json
Conserva la respuesta original en out/geo/ixtlan-overpass.json (cuando usa --fetch), convierte las vías y huellas de edificios disponibles y genera el archivo local geo-data.local.json. El modo geográfico se activa solo cuando ese archivo contiene datos. La referencia de área es la posición de cámara de la fotografía de la plaza, no la ubicación verificada del quiosco: https://commons.wikimedia.org/wiki/File:Plaza_principal_Ixtl%C3%A1n_del_R%C3%ADo_Nayarit.jpg (Dannyqu, CC BY-SA 2.0; no se reutiliza la imagen). La selección de tramo usa exclusivamente una vía continua de OSM y termina en el punto más cercano de esa vía a la referencia; no calcula una ruta navegable ni afirma que llegue al quiosco. Las relaciones multipolígono se omiten y se contabilizan, así como las geometrías inválidas. Las alturas de niveles y defaults son estimaciones. Revisar cobertura y fuente antes de publicar. ODbL y atribución: https://www.openstreetmap.org/copyright .
INEGI también dispone de cartografía de manzanas y vialidades: https://inegi.org.mx/servicios/catalogounico.html ; endpoints documentados para la localidad: https://gaia.inegi.org.mx/wscatgeo/v2/geo/mza/18/006/0001/U y https://gaia.inegi.org.mx/wscatgeo/v2/geo/vialidades/180060001 . Son capas de manzanas y ejes viales, no huellas individuales de edificios. No se fusionan automáticamente con OSM. Se pueden convertir a GeoJSON con el esquema del importador existente después de verificar CRS y licencias.
### Referencias arquitectónicas
El SIC confirma el quiosco histórico de la Plaza Principal (cantera trabajada, 1907): https://sic.gob.mx/ficha.php?table=monumento_icahe&table_id=2512 . La referencia visual de Visit México muestra el metal blanco, plataforma octogonal y cubierta perfilada: https://visitmexico.com/es/destino/2415/centro-historico-de-ixtlan-del-rio-nayarit . No se incorporan fotografías ni se afirma haber medido fachadas.
### Estado de QA
Conversión probada con fixture sintético (alturas, atribución, geometría continua y fallo sin datos). Descarga real no disponible en el entorno de edición por DNS; no hay datos OSM persistidos. ThreeCanvas no verificado. Para probar localmente:
    node --test scripts/geo-overpass.test.mjs
    npm run typecheck
    npm run dev
    npm run still -- AxlRiveraGeoEngineIxtlanV2 out/geo/v2.png --frame=650 --gl=angle
Revisar además 0, 149, 150, 450, 569, 570 y 749. No publicar una imagen de la maqueta como cartografía real.

### Segunda revisión visual
Se añadió Landmarks.tsx: modelo interpretativo de quiosco con base octagonal, remates, columnas, barandales, cubierta de seis tramos, escalinata, faroles y bancas; se activa únicamente para la maqueta. Las dimensiones y detalles no se midieron. Se probó visualmente una alternativa OpenGL/EGL por VTK con geometría equivalente ilustrativa (no salida nativa de Remotion): 6 segundos, 540 × 960, 24 FPS, 144 fotogramas, H.264, sin audio. Se inspeccionaron vistas del acercamiento y el resultado final; aún hay estilización y no se ha comprobado el render de ThreeCanvas. No se subió el video a Git.

## v0.3 — control geográfico y extracción reproducible (2026-12-08)
- Se corrige el origen de la búsqueda al marcador que publica el SIC para el quiosco: 21.035690 N, -104.369350 O. No es un centro de huella medido. La ubicación fotográfica de 2017 es otro punto. Los nodos de Presidencia y Santo Santiago se verificaron en Mapcarta (OSM). geo-anchors.json registra coordenadas, fuente y tipo.
- La composición AxlRiveraGeoControlMap muestra únicamente esos puntos con escala aproximada y norte. AxlRiveraGeoEngineIxtlanV3 no activa una retícula ficticia si faltan datos: muestra el control hasta cargar el extracto local. Las dos composiciones anteriores se mantienen registradas.
- Importación de multipolígonos con anillos interiores (patios), unión de segmentos reversos, omisión de geometrías incompletas; se mantienen IDs y atribución. Las alturas y colores se clasifican por procedencia, no por supuesta precisión. Se conserva archivo crudo y SHA-256. No se garantiza cobertura completa ni exactitud catastral.
- Arquitectura v3 opt-in: colores de cubierta y muro cuando existen etiquetas hexadecimales, estimaciones explícitas cuando faltan, luces más contrastadas, sombras direccionales, no aplicar fachadas genéricas a edificios históricos/religiosos etiquetados. No se ha verificado el render nativo.
- Adquisición manual: node scripts/geo-ixtlan.mjs --fetch; endpoint alternativo explícito --endpoint https://overpass.kumi.systems/api/interpreter; o node scripts/geo-ixtlan.mjs --input /ruta/export.json (JSON crudo Overpass, no GeoJSON). La consulta también se encuentra en scripts/geo-ixtlan.overpassql, lista para copiar a https://overpass-turbo.eu/ y exportar datos crudos. No hay descargas automáticas durante Studio, render o CI.
- Las consultas directas a OSM, Overpass e INEGI no respondieron desde el entorno de edición. No hay huellas reales persistidas; control de puntos solamente. QA nativo pendiente por falta de dependencias; las pruebas de multipolígono usan fixtures sintéticos.

### QA de control v0.3
Vista alternativa independiente de la capa de referencias: PNG de 1080 × 1920 y MP4 H.264 de 10 s, 540 × 960, 24 FPS, 240 cuadros; salida sin sonido. Se inspeccionó el fotograma final, verificando que las etiquetas y puntos estén dentro del encuadre. Las distancias rectas proyectadas aproximadas desde el marcador catalogado son 82 m a Presidencia, 139 m a Santo Santiago y 83 m a la posición de cámara de 2017. No indican distancias viales ni validan el centro físico del monumento. Los materiales de cubierta, iluminación contrastada y sombras se aíslan mediante realistic=true; la paleta lumínica de las versiones previas permanece intacta. Se memoriza la selección de edificios para evitar reconstruir las instancias de fachada en cada cuadro. Las pruebas de unión de anillos incluyen segmentos reversos, huecos y varias partes; tres comprobaciones del helper ejecutadas en JavaScript con fixture sintético. No se ejecutó el conjunto Node/TypeScript ni ThreeCanvas. Las APIs de OSM/Overpass/INEGI continuaron inaccesibles; no hay cartografía de calles descargada.

## v0.4 — segunda vía de adquisición: INEGI
Se incorpora un conversor offline de las capas oficiales GeoJSON de manzanas y vialidades. Documentación: https://inegi.org.mx/servicios/catalogounico.html . El conversor conserva anillos interiores, multipartes e identificadores; recorta ejes viales al cuadrado local de +/-450 m sin conectar segmentos inventados, y mantiene las manzanas completas que tocan el área. Proyección local en metros, origen del marcador SIC ya documentado. Los anchos de calles y la escala local son aproximaciones. No se infieren edificios, vegetación, patios de casas, alturas ni rutas navegables de las manzanas. La trayectoria se toma de un eje vial de origen, no de un servicio de navegación. Las capas oficiales y OSM no se fusionan automáticamente para no confundir discrepancias de captura.

Modo nuevo AxlRiveraGeoEngineIxtlanV4: primero OSM si existen huellas y calles; segundo INEGI si están disponibles manzanas y ejes; finalmente mapa de control si faltan ambos. Se mantienen las composiciones anteriores. No se requieren dependencias nuevas.

Adquisición explícita desde un entorno con red:
    node scripts/geo-inegi.mjs --fetch
Alternativa:
    node scripts/geo-inegi.mjs --blocks manzanas.geojson --roads vialidades.geojson
Los dos archivos crudos se conservan en out/geo/inegi, con SHA-256 registrado en geo-inegi.local.json. No se atribuye fecha de cartografía sin metadatos; opcional --source-date. Verificar términos de uso y cobertura de la descarga antes de publicación. Fuente en pantalla: INEGI. No confundir el marco geoestadístico con catastro.

Prueba reproducible: node --test scripts/geo-inegi.test.mjs . Se ejecutaron seis pruebas con Node 22.16.0 usando archivos de prueba sintéticos: todas aprobaron. Se verificó la documentación pública de INEGI; las APIs directas de INEGI y Overpass siguieron inaccesibles desde este entorno. No hay descarga real, render nativo ni comparación visual de la v0.4. Typecheck y revisión del render quedan pendientes del entorno con dependencias. No se iniciaron Actions ni servicios pagos.

## v0.5 — primera extracción OSM real
El usuario aportó export.json, extracción Overpass de 2026-12-08T20:24:15Z. Se conserva byte a byte en data/geo/ixtlan/osm-2026-12-08.json (SHA-256 e301cc98838922b402e918e7519c6829ca85cb64953f816fa0e782fa8a6cde3c). © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright . Contiene 101 vías, 51 nombres distintos, 585 vértices y una huella de edificio (Coppel, way/873451926). No contiene alturas verificadas. La nueva composición AxlRiveraGeoEngineIxtlanV5 carga el snapshot local sin red. Conserva un radio visual cuadrado de 470 m; 101 partes viales recortadas y 43 áreas de fondo inferidas de caras cerradas de la red con nodos OSM compartidos (no son manzanas oficiales). No se insertan edificios faltantes ni un quiosco inventado. Altura de Coppel: 6 m como estimación de visualización, sin modelo de fachada medido.
El recorrido de cámara de 230.56 m usa los ejes de Miguel Hidalgo (way/1055817684) e Ignacio Allende Norte (way/932759515), unidos por nodo 1659828844. Termina a 34.8 m del marcador SIC; no afirma llegar al quiosco ni es navegación. El video de referencia alternativo 25 s, 720x1280, 30 FPS, se genera mediante proyección perspectiva por software/OpenCV, con áreas de fondo inferidas por polygonize y geometría fuente coincidente; no es salida de ThreeCanvas. Código nativo no validado. Se verificaron siete comprobaciones de geometría y procedencia en JavaScript; pruebas Node añadidas para ejecutar localmente. Las versiones anteriores permanecen registradas y no se modifica main.

## v0.6 — complemento de huellas Overture
Se selecciona Overture Buildings, que conflaciona OSM, Microsoft ML, Google Open Buildings y otras fuentes bajo ODbL. Referencias: https://docs.overturemaps.org/guides/buildings/ , https://docs.overturemaps.org/attribution/ , https://docs.overturemaps.org/schema/v1.18.0/reference/buildings/building/ . No se ha obtenido la cobertura específica de Ixtlán: DNS de los servidores de datos no disponible en el entorno de edición.
Extracción por navegador: https://explore.overturemaps.org/ , buscar Ixtlán del Río y acercar al centro; habilitar Buildings, exportar GeoJSON de building. Alternativa con cliente Overture ya instalado: overturemaps download --bbox=-104.37390,21.03145,-104.36480,21.03993 -f geojson --type=building -o ixtlan-buildings.geojson . Importar: node scripts/geo-overture.mjs --input ixtlan-buildings.geojson [--release fecha]. No instalar paquetes ni ejecutar adquisiciones automáticas. La importación Node usa solo módulos estándar; guarda copia cruda y hashes, no altera snapshot OSM. Conserva multipolígonos, patios, IDs, metadatos de alturas y fuentes; filtra fuera de +/-470 m, anillos inválidos, duplicados de ID y construcciones subterráneas/elevadas/partes. Se da prioridad a la huella OSM de Coppel: se rechaza cualquier huella Overture que toque o se solape con ella, incluso si puede ser una construcción adyacente. No se resuelven solapamientos internos de Overture (ya conflacionado); revisar visualmente. Las alturas informadas no son mediciones verificadas; si faltan, usar plantas * 3.1 m o 5.5 m por defecto. Se preserva la forma, altura y material de techo como metadatos, pero el render todavía usa masas de cubierta plana; colores solo desde etiquetas válidas o paleta ilustrativa. Las fachadas procedurales se limitan a tipos residenciales conocidos, no edificios sin clase ni monumentos. 
AxlRiveraGeoEngineIxtlanV6 usa el complemento solo si se importaron nuevas huellas; si falta el archivo muestra la v5, sin retícula sintética. Ocho comprobaciones del conversor ejecutadas en aislamiento JS contra el snapshot real de v5 y huellas de prueba sintéticas; no se ha importado un extracto real Overture ni ejecutado el conjunto Node o un render de ThreeCanvas. Pruebas reproducibles: node --test scripts/geo-overture.test.mjs . Las versiones anteriores se conservan. No hay nuevas dependencias ni ejecución de CI.

## Continuidad del piloto y campus UDAO
Consultar [expediente de GeoEngine y UDAO](geoengine-udao-ixtlan.md) y [manifiesto de medios y escenas](geoengine-udao-manifest.json). Recogen las pruebas locales posteriores a V6, el feedback de fidelidad urbana, las fuentes y discrepancias del plantel, la trayectoria y QA medidos. UDAO sigue como preview en perspectiva por software; no se registra como composición nativa ni se afirma haber reconstruido la fachada. Se conserva main y las versiones previas.
