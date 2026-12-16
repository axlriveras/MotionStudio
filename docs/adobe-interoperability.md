# Exportación a Adobe Premiere Pro (experimental)

Desde main, con Node 22 y npm ci, una vez integrada esta funcionalidad:

```sh
npm run export:premiere:render -- /ruta/plan.json out/mi-edicion
```

Ejemplo de plan (ajustar al ID y duración reales de la composición):

```json
{
  "composition": "MiComposicion",
  "name": "Mi edición",
  "width": 1080,
  "height": 1920,
  "fps": 30,
  "duration": 60,
  "scenes": [
    {"name":"Introducción","start":0,"duration":30},
    {"name":"Cierre","start":30,"duration":30}
  ],
  "audioTracks": []
}
```

Todos los tiempos son fotogramas enteros; los segmentos deben cubrir la composición sin huecos. El render es local, ProRes HQ sin audio. Para conservar sonido, declarar cada pista explícitamente en audioTracks como un array de clips con file (ruta relativa al plan), name, start, in, duration y sourceDuration. No se extrae automáticamente la mezcla de Remotion. El exportador inicial presupone medios de la misma cadencia, dimensiones de secuencia y audio estéreo 48 kHz; verificar y normalizar previamente. No se admiten FPS fraccionarios.

Para medios ya preparados, usar npm run export:premiere -- manifiesto.json out/mi-edicion. El manifiesto tiene name, width, height, fps, duration y tracks, cada pista con kind (video o audio) y clips con los mismos campos de tiempo y archivo.

Importar premiere.xml desde Archivo > Importar en Premiere. Mantener la carpeta media junto al XML; las referencias son URLs absolutas, por lo que al mover el paquete a otra máquina puede ser necesario vincular medios. Comparar duración, cortes, encuadre y audio con el máster aprobado. Los efectos React y Three.js quedan horneados en los clips; no se convierten a efectos nativos.

No guardar los medios ni entregas en Git. No modificar .cache. No se añaden servicios externos ni dependencias. La compatibilidad real de importación y el render ProRes están pendientes de prueba; no considerar esta versión lista para producción.
