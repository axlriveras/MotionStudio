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
