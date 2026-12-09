# GeoEngine — expediente de desarrollo y prueba UDAO / Ixtlán del Río

Fecha de corte: 8 de diciembre de 2026 (Nayarit). Estado: experimental, no entrega final. Marca de trabajo provisional: Axl Rivera. Base de código: feat/geoengine-ixtlan-v6. No se modifica main ni se registra una nueva composición sin validación.

## 1. Objetivo y decisiones del usuario
Crear mapas de navegación animados con calles reales, volúmenes arquitectónicos simplificados pero reconocibles, vegetación estilizada, ruta azul, cámara aérea y acercamiento al destino. Referencia de lenguaje visual: video aportado v14044g50000dbm9jj7og65rb8q20r10(1).mp4, 24.57 s, 512×910, 30 FPS. No copiar marcas, interfaz ni imágenes del video. El usuario aceptó la primera base, solicitó cartografía real y mejor arquitectura; luego aclaró que no busca fotorrealismo y rechazó la ciudad procedural genérica por falta de parecido con Ixtlán. Se prioriza la fidelidad de una manzana y del destino. El campus Álica es el siguiente caso solicitado. La aprobación para avanzar no equivale a aprobar un video final.

## 2. Historial de ramas y estado

| Versión | Rama | Commit de corte | Evidencia |
|---|---|---|---|
| V1 | feat/geoengine-ixtlan | 5c886af41e4fb8fa4b06fe18dd3c369217453951 | Maqueta sintética; preview 25 s; importador GeoJSON |
| V2 | feat/geoengine-ixtlan-v2 | 49494c5e2872fb5f5c2cf6d888787f2ff5ad5d1d | Overpass, instancias de fachada, quiosco; 5 comprobaciones de fixture; preview 6 s |
| V3 | feat/geoengine-ixtlan-v3 | 966540d1dc8d28a7ac0d4046c374ae1d8e53de6d | Control geográfico, multipolígonos y patios; 3 comprobaciones del helper; preview 10 s |
| V4 | feat/geoengine-ixtlan-v4 | 23a1f86151fc21aa1553e0124f684d8d6a8ef75e | Importación alternativa INEGI; 6 pruebas Node sintéticas; sin datos reales INEGI |
| V5 | feat/geoengine-ixtlan-v5 | 47aed5a007a24b0f17848d94f08b4649e536580c | Snapshot OSM real; 7 comprobaciones; preview 25 s |
| V6 | feat/geoengine-ixtlan-v6 | 272fd20a3ec1755b64a003d1b8c51782dcbc3999 | Complemento Overture; 8 comprobaciones con snapshot real y fixture de edificios; sin descarga Overture |
| Mapa estilizado | Sin commit | — | Preview 12 s; arquitectura ilustrativa rechazada por falta de semejanza |
| Plaza detallada | Sin commit | — | Preview 10 s; portales, jardines, quiosco, torre; arquitectura aproximada |
| UDAO v0.1 | Prueba local | — | Preview 10 s; mapa en perspectiva, zona de llegada; no fachada ni composición nativa |

Las pruebas anteriores se consignan según su bitácora; no se reejecutan en este corte. Main verificada en 8e816b03fb54590e044e08cec52cb2586f5ec998. Ver [GeoEngine original](geoengine-ixtlan.md) para detalle histórico.

## 3. Arquitectura del motor y fuentes
- src/shared/geo/model.ts: GeoData, x este y z sur en metros, proyección tangente local, longitud acumulada, cámara determinista.
- src/shared/geo/GeoEngine.tsx: ThreeCanvas, vías, extrusión de huellas, materiales, sombras opt-in, UI y trazado. Architecture.tsx: instancias de fachada. Landmarks.tsx: quiosco interpretativo.
- src/brands/axl-rivera/projects/geoengine-ixtlan/: seis composiciones, mapa de control, geo-anchors.json, snapshot OSM y datos suplementarios locales. Root registra AxlRiveraGeoEngineIxtlan y sufijos V2–V6 (1080×1920, 30 FPS, 750 cuadros), más AxlRiveraGeoControlMap (300 cuadros). No existe todavía una composición UDAO.
- Scripts geo-import, geo-overpass, geo-multipolygon, geo-ixtlan, geo-inegi, geo-ixtlan-snapshot y geo-overture con adaptadores y pruebas correspondientes; adquisición explícita, sin llamadas de red durante render.
- Versiones del manifiesto: Node 22; Remotion y extensiones 4.0.549; React 19.2.0; Three 0.187.0; R3F 9.8.2; TS ~5.9.3.

**Fuente real conservada:** data/geo/ixtlan/osm-2026-12-08.json, export.json aportado por usuario, Overpass timestamp 2026-12-08T20:24:15Z. 102 ways, 101 viales, 51 nombres viales distintos, 585 ocurrencias de vértices, una huella (Coppel, way/873451926). SHA-256 e301cc98838922b402e918e7519c6829ca85cb64953f816fa0e782fa8a6cde3c; Git blob 136748f6eaa19073fbd53d1dbef80f633ece5cfc, coincidente con archivo local. © OpenStreetMap contributors, ODbL 1.0; https://www.openstreetmap.org/copyright y https://opendatacommons.org/licenses/odbl/1-0/ . No equivale a catastro ni a geometría completa de edificios.

Centro histórico: origen [-104.36935,21.03569] (marcador catalogado del SIC, no centro medido del quiosco), extensión ±470 m. V5 usa Hidalgo way/1055817684 y Allende Norte way/932759515, nodo compartido 1659828844; trayectoria 230.56 m, término a 34.8 m del marcador SIC. 43 superficies inferidas de caras de red, no manzanas oficiales; altura Coppel 6 m y anchos estimados. V6 conserva OSM y solo activa complemento tras importar huellas nuevas.

Referencias:
- Plaza: https://mexicoescultura.com/recinto/67812/plaza-principal-de-ixtlan-del-rio.html ; quiosco SIC https://sic.gob.mx/ficha.php?table=monumento_icahe&table_id=2512 ; referencia visual https://visitmexico.com/es/destino/2415/centro-historico-de-ixtlan-del-rio-nayarit . La foto https://commons.wikimedia.org/wiki/File:Plaza_principal_Ixtl%C3%A1n_del_R%C3%ADo_Nayarit.jpg geolocaliza la cámara, no el centro del quiosco. No se incorpora fotografía de terceros al render.
- Puntos OSM vía Mapcarta: https://mapcarta.com/es/N1655542090 y https://mapcarta.com/es/N330593107 .
- INEGI Marco Geoestadístico https://inegi.org.mx/servicios/catalogounico.html : manzanas y vialidades, no edificios individuales; no descargadas.
- Overture https://docs.overturemaps.org/guides/buildings/ y https://docs.overturemaps.org/attribution/ : complemento ODbL, cobertura local no comprobada; DNS bloqueado en entorno previo. No se cuenta como dato disponible.

## 4. Campus UDAO: ficha y trazado
Nombre descriptivo: Universidad del Álica de Occidente, campus Ixtlán del Río; rótulo de prueba: Instituto UDAO / Campus Ixtlán del Río. No se usó logo ni se afirma aprobación institucional.

Fuentes consultadas el 8-12-2026:
- https://www.institutoudao.com/ : Eulogio Parra Maldonado 150, Centro, Ixtlán del Río, CP 63950.
- https://universidad-del-alica-ixtlan.webnode.mx/ : Eulogio Parra 164, CP 63940.
- https://universidades.app/instituciones/nayarit/universidad-del-alica-de-occidente-campus-ixtlan-del-rio-nayarit/ : número 150, CP 63940.
- https://www.escuelasmexico.org/universidad-del-alica-de-occidente-campus-ixtlan-del-rio-nayarit-licenciatura-discontinuo-nayarit : entre 5 de Mayo y Cristóbal Colón, posterior Emiliano Zapata.
- https://escuelasmex.com/directorio/18PSU0042K/universidad-del-alica-de-occidente-campus-ixtlan-del-rio-nayarit : punto publicado 21.033524,-104.372038; no prueba la entrada.
**Discrepancia de domicilio y CP:** confirmar con plantel. No resolver inventando una ubicación exacta.

Métricas del código original inspeccionado el 8-12-2026:
- Origen [lon,lat] [-104.37165,21.03358], R=6371008.8 m, recorte ±570 m, 85 líneas viales visibles, 31 caras de fondo inferidas por polygonize(unary_union(...)) y buffer interior 5 m. No son manzanas oficiales; se excluyen puentes, túneles y servicio de la inferencia, pero intersecciones planas aún pueden crear caras incorrectas.
- 5 de Mayo Sur way/152775510 primeros cuatro vértices; nodo compartido 1655560972 con Eulogio Parra way/152773775. Zona hasta Cristóbal Colón Sur way/932759509, nodo 1655560975. Longitud de zona 185.5880898815663 m; trayecto animado hasta su mitad 203.0625022195477 m. Final gráfico [lon,lat] [-104.3717347194691,21.03358249212289]. Es punto medio del eje vial, no puerta ni ubicación confirmada del inmueble.
- Anchos de visualización primary 9 m, tertiary 8 m, residential 6 m, service 3.4 m, resto 5 m. Franja de llegada buffer 8 m. Sin validación de sentidos viales ni tiempos de conducción.
- Archivo de origen del preview: alica_preview/render.py, SHA-256 2052850057e26b468cf81b715ba1174e088c59ceb4653a7163289c15adc12f62. Python 3.13.5, NumPy 2.3.5, OpenCV 4.13.0, Shapely 2.1.2, Pillow 12.3.0, FFmpeg, Lato regular/bold. **Es proyección perspectiva por software (2.5D), no OpenGL ni salida ThreeCanvas.** No contiene edificios modelados.
- Arte: fondo claro, red gris azulado, verde grisáceo, ruta azul #236CEB, tipografía Lato, tarjetas limpias. La revelación de una fachada reconocible es el objetivo pendiente. La prueba horizontal no fija el formato final.

### Escenas del preview existente
24 FPS, 240 cuadros, 960×540. Toma continua, sin audio. Rangos inclusivos.
| ID | Frames | Acción | Estado |
|---|---|---|---|
| udao-approach | 0–177 | Aproximación cartográfica por 5 de Mayo y Eulogio Parra | Preview revisado |
| udao-arrival | 178–239 | Acercamiento, tarjeta de zona y rótulo Entrada sin verificar | Preview revisado |
| udao-facade | Por definir | Revelación de fachada real simplificada | Bloqueado por referencias |
Smoothstep de progreso 0.5–8.3 s, aproximación 0–3 s, acercamiento 6.8–9.9 s, rótulo cambia t>7.4 s. No música, narración, SFX ni logo.

## 5. Inventario medido y QA
Todos los MP4 encontrados y comprobados con FFprobe en este corte: H.264, yuv420p, sin audio. No se guardan binarios en Git. No son masters.
| Archivo | Duración | Dimensiones | FPS / cuadros |
|---|---:|---|---|
| GeoEngine_Ixtlan_preview.mp4 | 25 s | 540×960 | 24/600 |
| GeoEngine_V2_arquitectura.mp4 | 6 s | 540×960 | 24/144 |
| GeoEngine_Ixtlan_control.mp4 | 10 s | 540×960 | 24/240 |
| GeoEngine_Ixtlan_cartografia_real.mp4 | 25 s | 720×1280 | 30/750 |
| GeoEngine_Ixtlan_estilo_mapa.mp4 | 12 s | 960×540 | 24/288 |
| GeoEngine_Ixtlan_plaza_detallada.mp4 | 10 s | 960×540 | 24/240 |
| GeoEngine_UDAO_Ixtlan_previsualizacion.mp4 | 10 s | 960×540 | 24/240 |

Campus: 683621 bytes, SHA-256 51d67bdf2599a694067fc9189930722524f08f6602c7975b0f45b95110fb9122. Decodificación completa con ffmpeg -v error -i <archivo> -f null - sin errores. Hoja de contacto revisada 0,72,144,239 (0,3,6,9.96 s): atribución visible, ruta alineada al eje representado, señalización aproximada. Colisión parcial entre tarjeta de zona y etiqueta 5 de Mayo en fotogramas intermedios; corregir en siguiente versión. No certifica navegación, fluidez completa o fachada. No se repitieron renders anteriores ni npm test/typecheck/ThreeCanvas. No se ha evaluado audio porque no existe.

| ID | Severidad | Pendiente |
|---|---|---|
| UDAO-01 | Bloqueante | Confirmar domicilio, entrada, lado de calle y obtener foto frontal/lateral autorizada |
| UDAO-02 | Mayor | Modelar fachada y volúmenes próximos reconocibles; no inventar logo |
| UDAO-03 | Mayor | Registrar composición nativa independiente solo tras revisión visual |
| UDAO-04 | Menor | Evitar colisión de etiquetas en 3 y 6 s, revisar 0,72,144,177,178,239 |
| GEO-01 | Mayor | Cobertura de huellas escasa; INEGI/Overture sin descarga |
| GEO-02 | Mayor | Pruebas completas, typecheck, render nativo y revisión visual pendientes |

## 6. Reproducción
Con entorno Node 22 y dependencias fijadas ya disponibles:
    git fetch origin
    git switch feat/geoengine-ixtlan-v6
    npm run doctor
    npm test
    npm run typecheck
    npm run dev
    node --test scripts/geo-ixtlan-snapshot.test.mjs scripts/geo-overture.test.mjs
    npm run still -- AxlRiveraGeoEngineIxtlanV6 out/geo-v6.png --frame=450 --gl=angle
Estos comandos no se afirman ejecutados en este corte. V6 muestra v5 sin huellas adicionales. Complemento autorizado: node scripts/geo-overture.mjs --input ixtlan-buildings.geojson. Validar fuente, licencia y cobertura.

El script original de la prueba UDAO se conserva en la sesión y en la copia local de respaldo, separado de los componentes TSX; usa /mnt/data/export.json, escribe /mnt/data/GeoEngine_UDAO_Ixtlan_previsualizacion.mp4 y /mnt/data/alica_preview/qa-*.jpg. Para reproducir usar una copia de trabajo, adaptar P y rutas de Lato al entorno, preparar export.json y alica_preview/, ejecutar python render.py con las dependencias ya existentes. No sobrescribir el original. Los demás rasterizadores alternativos no están disponibles como fuentes en el inventario local; se preservan evidencias y metadatos, no se promete reproducibilidad exacta. No instalar paquetes ni lanzar render/Actions en esta documentación.

## 7. Siguiente puerta de aprobación
Primero foto o plano autorizado del plantel, verificar acceso y silueta; modelar una fachada sencilla con proporciones y niveles reconocibles. Presentar una vista aérea y una vista a nivel de calle antes de extender la ciudad. Después integrar la composición en Remotion, mantener baseline de la prueba actual, verificar geometría, typecheck, render, fotogramas y atribución. Elegir formato final y audio con el usuario. No publicar como guía de navegación ni como reconstrucción exacta.

Criterio de aceptación: alguien que conoce el plantel lo reconoce por su silueta y relación con la calle, el trazado está basado en datos comprobables, las aproximaciones se identifican, y el archivo pasa QA técnico y visual. Se busca fidelidad urbana y estilo de mapa, no fotorrealismo.
