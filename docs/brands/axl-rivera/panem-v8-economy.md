# Panem V8 — capítulo de economía

Capítulo 03: 1827 frames / 30 fps = 60.9 s. Conserva los 8 intervalos y todos los cues de voz existentes. ARPanemV8Economia: 8 reconstrucciones conceptuales originales en Three.js: circuitos, turbina, ferrocarril, cultivos, mina, plato austero, mesa abundante y red de distribución. Cámara, sombras, material y OpticalFinish reutilizados de V8 FX; se alternan escalas y composición, no se reutilizan carteles ni placas de apertura. Las rutas animadas son ilustrativas: no expresan volúmenes, distancias ni ubicaciones reales. La foto local de carbón ya producida es opcional en el intervalo exacto. Los demás recursos fotográficos específicos siguen pendientes; la revisión de CI fuerza photography=false para probar las reconstrucciones nativas, no presume fotografía integrada.

ARPanemDocumentalV8Revision conserva apertura, voz y tiempos de la base. Sustituye exactamente 2412–4238 y 7357–8244 por capítulo 03 y teselas V8 con voice=false; no duplica narración. Los restantes capítulos permanecen en V7 con recursos pendientes. Es una composición de trabajo, no entrega completa. No mezcla música nueva ni activa proveedores. No se modifica main.

CI prueba fotogramas de los ocho planos y dos extractos animados, no el minuto completo. Revisión de voz/ASR y derechos pendiente. La estética de maqueta industrial es una decisión editorial para esta prueba, no fotorealismo ni referencia cinematográfica canónica. Requiere evaluación del propietario antes de extenderla.


## Placas de la muestra fotográfica
`Panem-V8-Economia-placas.zip` contiene mina y escasez, dos recreaciones originales. `npm run panem:v8:economia:import -- /ruta/Panem-V8-Economia-placas.zip` valida los SHA-256 antes de copiar. Se descartó la generación de banquete porque produjo un collage. La muestra de 604 frames, 20.13 s, cubre exactamente los frames locales 430–1033 del capítulo, con voz original. Se produjo localmente con OpenCV/FFmpeg: perspectiva 2.5D aproximada, grano, viñeta, polvo discreto y subtítulos sincronizados. No equivale al render nativo de la composición de Remotion. Las otras cinco placas de industria/abundancia siguen pendientes; el diagrama final tiene su propio diseño conceptual.


## QA del primer render
La primera revisión nativa produjo diez fotogramas y dos vídeos con voz. La red de distribución recortaba nodos periféricos en el formato 9:16. Se ajusta cámara, FOV y orientación, se añaden etiquetas proyectadas en pantalla y una prueba geométrica de las esquinas de cada nodo para que estén dentro del área segura en cinco momentos del movimiento. Las maquetas son recursos conceptuales, no equivalentes a fotografías reales de la saga. El workflow publica primero los fotogramas para comprobar la corrección antes de los extractos animados.
