# Instituto UDAO — cuatro razones para inscribirte, enero 2027

## Estado anterior (V2, histórico)
Exportación audiovisual V2 realizada y entregada fuera de Git para revisión previa a publicación. Composición vertical 1080 × 1920, 30 fps, 1410 frames (47 s). Todo el diseño está creado mediante SVG y animación determinista dependiente del frame; sin fotografías, stock ni servicios externos.

## Escenas y locución aprobada
| Tiempo | Escena | Locución |
| --- | --- | --- |
| 0:00–0:04.50 | Gancho | ¡No elijas dónde estudiar sin antes conocer estas cuatro razones! |
| 0:04.50–0:08.57 | Introducción | ¿Por qué estudiar en el Instituto Universitario del Álica de Occidente? |
| 0:08.57–0:16.47 | Flexibilidad | Número uno. Estudia únicamente los sábados. Combina tu carrera universitaria con tu trabajo y tus actividades diarias. |
| 0:16.47–0:24.03 | Vocación | Número dos. Encuentra tu vocación. Elige entre diferentes licenciaturas y estudia lo que realmente te apasiona. |
| 0:24.03–0:30.80 | RVOE | Número tres. Estudia con confianza, con programas que cuentan con reconocimiento de validez oficial federal. |
| 0:30.80–0:36.67 | Cercanía | Número cuatro. Estudia cerca de ti, con nuestros campus en Ixtlán del Río y Las Varas. |
| 0:36.67–0:47.00 | Cierre | Tu futuro no se espera. Se construye. ¡Iniciamos clases en enero! Instituto UDAO. ¡Inscríbete hoy y da el siguiente paso hacia tu futuro! |

## Dirección de locución
- Voz propuesta: Esteban – Impacto & Persuasión (ElevenLabs, ID ZtbLGDpImZRjujtsiX9m), voz masculina joven, español mexicano, descrita en el catálogo como dinámica, convincente y natural para campañas y redes. Selección editorial aprobada por el solicitante; una toma generada y recibida en MP3.
- Modelo propuesto: eleven_v4. Una toma continua del guion aprobado (108 palabras; 708 caracteres incluyendo separaciones). Ritmo orientativo: 150–160 palabras por minuto, con pausas breves entre razones y margen al final para el outro externo. El MP3 recibido tiene 46.445714 s de duración de contenedor y 46.4 s de señal decodificada; montaje extendido a 47 s para conservar el ritmo y la salida.
- Interpretación: gancho directo, énfasis en «cuatro razones» y «únicamente los sábados»; enumeración clara y natural; RVOE con dicción precisa; cierre creciente en «enero» e «inscríbete hoy», sin voz institucional solemne. Mantener el texto aprobado.
- Presupuesto consultado el 15 de diciembre de 2026 mediante una estimación sin generación: 353.9646 créditos, equivalente estimado a 0.0643572 USD para una toma. El solicitante autorizó una toma con esta voz. ElevenLabs confirmó la generación completada el 15 de diciembre de 2026 y registró 354 créditos. No se inició una segunda generación. Verificar derechos comerciales de uso antes de publicar.
- Locución sincronizada mediante las pausas detectadas en el audio real, con cortes en frames 135, 257, 494, 721, 924 y 1100. No se aceleró la locución. Música y efectos originales sintetizados localmente; mezcla con ducking, -15 LUFS integrados y pico verdadero estimado -2.34 dBTP antes de codificación AAC. Sin logo ni outro incorporado.

## Revisión pendiente
- La paleta carbón, blanco y lima es una propuesta creativa provisional; no representa colores oficiales.
- Decisión del solicitante: no incorporar ningún logotipo ni producir un outro institucional dentro de esta composición. El solicitante agregará su propio outro al final, fuera de esta producción. Conservar el cierre publicitario con el inicio en enero y la llamada a inscribirse, sin logotipo.
- Sábados y enero: información indicada por el solicitante. Confirmar modalidades, oferta, contacto y fechas por plantel antes de publicar.
- La institución anuncia RVOE federal; confirmar número y vigencia de cada acuerdo aplicable en SIRVOES. El documento dibujado es ilustrativo.
- La exportación local V2 contiene la mezcla completa. Se entregó mezcla.m4a aparte. El conector de GitHub no admite transferir directamente los bytes del archivo local, por lo que la mezcla no está versionada aún. El registro busca el archivo `public/brands/instituto-udao/projects/razones-inscripcion-enero-2027/mezcla.m4a`; si falta, Studio presenta la composición visual en silencio. Incorporar exclusivamente esa mezcla en la rama de producción si se requiere reproducción en Studio. No se han habilitado servicios ni infraestructura.
- Validación local: TypeScript estricto del generador SVG, nueve fotogramas revisados, 1410 fotogramas exportados mediante el mismo generador SVG, rasterización local y FFmpeg; ffprobe confirmó H.264 1080 × 1920 a 30 FPS y AAC, ambas pistas de 47.000 s; decodificación completa sin errores. El registro Remotion con audio no se ha ejecutado en Studio. Pendiente revisión editorial previa a publicación y confirmación de los acuerdos RVOE.

## Studio
Reiniciar Studio desde main para sincronizar la rama de producción. Buscar la composición InstitutoUdao-RazonesInscripcion-Enero2027. No fusionar la producción a main.

## V3 — revisión creativa del 15 de diciembre de 2026
- Versión activa: `art-v3.ts`, `geography.ts` y `register.tsx`; `art.ts` se conserva como referencia de V2. Mismo ID, 1080 × 1920, 30 fps, 1410 frames; cortes originales. Tipografía cinética, contraste editorial carbón/papel/lima (paleta provisional), siete escenas diferenciadas y transiciones diagonales. El 4 se construye con `THREE.ExtrudeGeometry`, cámara perspectiva, iluminación direccional y proyección de caras a SVG; no usa WebGL. Los demás objetos usan composición vectorial y profundidad por capas. No se agregan logotipo, outro, música ni efectos.
- Mapa: contorno MX-NAY de https://github.com/amcharts/amcharts4-geodata/blob/master/dist/es2015/json/mexicoHigh.json, geometría proyectada equirectangular con corrección de coseno de latitud 0.93. Licencia original incluida en `AMCHARTS-GEODATA-LICENSE.txt`; atribución en pantalla. Localidades aproximadas (no domicilios de los campus): Ixtlán del Río 21.038, -104.3697 (https://mapcarta.com/es/Municipio_de_Ixtl%C3%A1n_del_R%C3%ADo); Las Varas 21.18057, -105.1365 (https://mapcarta.com/es/20344002). No representar rutas ni distancias. Verificar RVOE y datos institucionales antes de publicación.
- Audio: `UDao_Locucion.m4a` aprobado, 47 s, AAC estéreo 48 kHz. La producción busca únicamente esa pista, no la mezcla antigua. La pista limpia se mantiene fuera del repositorio público; si no está disponible, Studio muestra imagen sin voz. Preview local incluye los mismos paquetes AAC sin recodificación, SHA256 a6186ecac6d2a2c952a0ad53fecc896245ee72cec549630f38bbf26e20e84490. No se generó otra voz ni se consumieron créditos.
- QA: TypeScript estricto de los cuatro módulos de producción/entrada temporal aprobado con las dependencias Remotion 4.0.549, Three 0.187.0 y React 19.3.1. Se inspeccionaron 14 fotogramas de retención/acentos, se corrigió la superposición del 4 con el titular y se revisaron 12 fotogramas del video en límites de escena. Cortes usan barrido lima intencional, no cuadros negros. Preview H.264 540 × 960, 30 fps, 1410 frames, 47 s, AAC, decodificación completa OK; sonoridad -16.7 LUFS, pico verdadero -1.9 dBFS. Rasterizado local mediante el generador SVG/Three de la composición y FFmpeg; no es máster 1080p. El intento de render Remotion con Chrome Headless Shell llegó a `prepareServer` pero falló por `uv_interface_addresses` del entorno. Falta confirmar Studio en Codespaces y render 1080p. No se modificaron dependencias del repositorio, main ni workflows.
- Entregables privados fuera de Git: `Instituto_UDAO_V3_Preview.mp4` y `Instituto_UDAO_V3_Fotogramas.png`. Revisión creativa pendiente de aprobación del solicitante. No cerrar rama.
