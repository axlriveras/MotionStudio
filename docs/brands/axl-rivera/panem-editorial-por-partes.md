# Panem — retorno a la dirección editorial por partes

El propietario rechazó V9 y confirmó retomar la línea de la apertura híbrida recuperada del artefacto 16033875994 (960 frames, 32 s, 1080 × 1920). La rama V9 se mantiene como respaldo; esta rama parte del corte original d11fe5798e7cfa9ef3a2f55af7ecbb402e67c10b. No se modifica PanemHybridOpening ni la narración. Evitar escenarios 3D geométricos, carteles saturados, imágenes duplicadas y efectos sin intención. Mantener tinta #111414, crema #E7DDC6, rojo #8D1C1C y oro #BD9B65, fotografía cinematográfica y motion editorial con ritmo de voz.

Cada capítulo se divide en fragmentos de aproximadamente 15–30 s según las frases originales. Aprobar cada fragmento antes de avanzar. Los ocho capítulos y sus tiempos están en editorial-parts.json.

## Parte 02A — 00:32.000 a 00:51.367
581 frames. Primeras dos tomas de origen con los nueve cues existentes. Fotografía original de archivo (ImageGen 331b5a62-261c-473e-bf61-421c89e83f8c); mapa de referencia norteamericano generado localmente con datos GSHHS de Basemap y textura de papel procedural. Se descartó la generación de ruinas porque produjo un collage. Por eso el mapa es un tratamiento editorial provisional, no una placa fotográfica nueva de ruinas, ni mapa canónico. Se puede revisar el ritmo y reemplazar el recurso si se requiere.

Revisión local de 581 frames a 540 × 960, H.264/AAC, 30 fps, voz original, compuesta con Pillow/FFmpeg; no es un render nativo de Remotion. Composición editable equivalente ARPanemEditorialParte02A y unión con apertura ARPanemEditorialRevision (1541 frames, 51.37 s). Importar las tres placas mediante npm run panem:editorial:import -- /ruta/Panem-Parte02A-recursos.zip; verificación SHA-256. Binarios nuevos no se han subido a Git, así que el workflow valida tipos y tiempos, no renderiza la composición nueva. El render nativo y Full HD quedan pendientes hasta importar los recursos. No publicar ni fusionar. Aprobación artística pendiente.
