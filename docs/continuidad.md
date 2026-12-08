# Continuidad del estudio audiovisual Remotion

**Última verificación:** 6 de diciembre de 2026.  
**Repositorio privado:** [axlriveras/Remotion](https://github.com/axlriveras/Remotion).  
**Propietario y director editorial:** Axl Rivera.  
**Finalidad de este archivo:** retomar el trabajo desde una conversación nueva de ChatGPT, Codex o Codespaces sin depender del historial del chat. Es una fotografía verificada del estado, no un registro automático de cambios.

## 1. Cómo retomar

1. Leer este documento, AGENTS.md y las Skills de Remotion pertinentes. Revisar GitHub en vivo: rama activa, último commit, PR, CI y cambios externos. No asumir que los SHA de este punto de control siguen siendo los últimos.
2. Para Panem, utilizar la rama `feat/axl-rivera-panem`, [PR #4](https://github.com/axlriveras/Remotion/pull/4), todavía borrador y no fusionado al momento de la verificación. Leer el guion y la dirección artística antes de editar.
3. Continuar desde la siguiente tarea pendiente, sin recrear infraestructura, pedir otra vez decisiones aprobadas ni repetir generaciones de voz.
4. Actualizar este documento y la documentación del proyecto después de cambios relevantes, especialmente antes de cambiar de conversación. Registrar el commit, pruebas, decisiones del propietario, pendientes y bloqueos. Distinguir aprobación del propietario, verificación técnica y revisión artística.

## 2. Objetivo del estudio y forma de trabajo

- Estudio de producción audiovisual asistida por IA, organizado por marcas: Axl Rivera, Stay See y Nayarit en Punto. Cada video conserva código, recursos y documentación propios. No recuperar proyectos de los respaldos ni crear composiciones de demostración sin solicitud.
- **Decisión explícita del propietario (6 de diciembre de 2026): continuar en ChatGPT, sin depender de Codex.** La transferencia a Codex consumió su cuota de cinco horas sin un avance que el propietario considerara útil. ChatGPT dirige e implementa cambios mediante el conector GitHub; GitHub Actions prueba y renderiza, y Codespaces/Remotion Studio permite revisar. No volver a transferir a Codex salvo solicitud explícita posterior. Priorizar avances concretos, verificables y de alcance acotado; no repetir trabajo ni lanzar procesos innecesarios.
- Aspiración estética: ensayos documentales de alto nivel, con imágenes originales, ritmo, profundidad, tipografía y visualizaciones informativas. No reducir los videos a diapositivas animadas o iconos genéricos.
- Remotion y extensiones oficiales 4.0.543, React 19.2, TypeScript, Node 22; dependencias fijadas en package-lock.json. FFmpeg/FFprobe están incluidos en el flujo de Remotion; no instalar otro binario sin necesidad concreta. Biblioteca compartida en `src/shared/editorial/` (11 tipos de escenas, textos, gráficos, transiciones, mezcla, subtítulos y validación de manifiestos).
- No se necesita una API de OpenAI para la dirección asistida por ChatGPT/Codex. ElevenLabs Creator está contratado y la clave se guardó en GitHub Actions Secrets como `ELEVENLABS_API_KEY`; nunca pedir ni incluir su valor en documentos, código o logs. La autenticación y TTS real de V2 se comprobaron; también la lectura de historial de la toma V4. No hay validación real de síntesis por API con V4 todavía: PR #5 solo prueba su contrato con mocks. La versión de V4 observada en historial fue una variante interna, no un ID que deba usarse para sintetizar.
- No generar audio pagado, música ni SFX sin autorización explícita de consumo. No regenerar tomas aprobadas. No guardar renders finales, ZIP temporales ni secretos en Git. Los archivos fuente aprobados y su procedencia sí se versionan.

## 3. Estado de Git y validación técnica

Punto de control **anterior a esta actualización de documentación**:

| Rama o hito | Referencia verificada | Estado |
| --- | --- | --- |
| main | `593b497ba2e66b1b07148bd6403d9b908219706d` | Framework y Eleven v4/historial integrados |
| feat/axl-rivera-panem | `40da30d6045325b710975b7e122bc6d32d6e44c4` | Activos reales de la apertura versionados; PR #4 borrador |
| [PR #1](https://github.com/axlriveras/Remotion/pull/1) | `20578dcf` | Tooling de producción fusionado |
| [PR #2](https://github.com/axlriveras/Remotion/pull/2) | `9d32f662` | Framework editorial fusionado |
| [PR #3](https://github.com/axlriveras/Remotion/pull/3) | `23b130b` | ElevenLabs manual fusionado |
| [PR #5](https://github.com/axlriveras/Remotion/pull/5) | `593b497b` | V4 e historial fusionados |
| feat/elevenlabs-v4-history | `893bdddf0f771f8b11b11248792310c65a824f13` | Rama del PR #5 ya fusionado; candidata a limpieza |
| chore/panem-recover-approved-v4 | `d78d48a2800008c9556c2deff99f64aeb90d2484` | Rama auxiliar, conservar hasta rescatar evidencia de alineación |
| backup/remotion-completo-antes-de-limpieza-2026-11-12 y backup/tigre-de-alica-antes-de-reiniciar | Respaldos históricos | No modificar ni borrar |

La rama de Panem estaba un commit detrás de main (integración V4 del PR #5) al verificarla. No sustituir el trabajo de producción ni forzar pushes. Antes de integrar la producción, actualizar respecto a main de forma segura, resolver los cambios documentales y volver a ejecutar CI. No fusionar PR #4 como entrega final sin revisión y autorización. La limpieza de ramas auxiliares se hará solo tras verificar ausencia de trabajo exclusivo necesario.

Evidencia reciente de la rama de Panem:

- [CI de PR #4](https://github.com/axlriveras/Remotion/actions/runs/47707236890): completada con éxito, **38 de 38 pruebas**, 0 fallos; TypeScript, entorno y render de integración verificados.
- [Render real de la apertura híbrida](https://github.com/axlriveras/Remotion/actions/runs/47707233118): nueve activos comprobados por SHA-256, seis fotogramas de control, composición registrada a 1080×1920, 30 fps, 960 frames, codificación 960/960 y validación técnica del MP4 con audio aprobada. Artefacto `panem-review-real`, ID 16011389517; expira el 9 de diciembre de 2026 a las 22:02 UTC. El código y los activos fuente permanecen versionados y permiten volver a renderizar. No depende del artefacto.
- No confundir CI verde con revisión artística: falta comprobar la reproducción de la apertura real en Studio por Axl, y aprobar el diseño y montaje antes de escalar.

## 4. Producción activa: ¿Cómo funciona el sistema de poder de Panem?

**Marca:** Axl Rivera. **Slug:** `panem-sistema-de-poder`. **Formato:** vertical 9:16, 1080×1920, 30 fps. **Apertura:** 32 segundos; el documental completo sigue pendiente. No fijar la duración final artificialmente.

### Dirección editorial aprobada

Axl rechazó el primer guion por breve, genérico y simplista. Quiere contenidos ricos, útiles, explicativos y con profundidad aunque duren más de un minuto. El cine y las series sirven para explicar economía, política, historia, ciencia, filosofía y sociedad, no solamente resumir películas o enumerar curiosidades. El guion base aprobado tiene 1186 palabras (aprox. 8–9 min a ritmo documental, duración no definitiva). Se enriqueció con canon y fuentes primarias; la apertura se adaptó después a lenguaje oral. El análisis de Panem aborda la dependencia del Capitolio, la economía extractiva, la fragmentación, los agentes de la paz, las teselas, los Juegos, pan y circo, propaganda y Hume. No revelar el desenlace de Amanecer en la cosecha. No inventar cifras ni fronteras del universo ficticio; distinguir canon de interpretación.

- [Guion, investigación y storyboard](brands/axl-rivera/panem-sistema-de-poder.md). El primer párrafo del guion base es histórico: la apertura vigente está en `src/brands/axl-rivera/projects/panem-sistema-de-poder/opening-voice-v4.txt`.
- El guion base completo existe; solo se ha producido la narración y animación de la apertura. No afirmar que ya existe el documental completo.

### Voz y sonido

| Parámetro | Aprobado |
| --- | --- |
| Voz | George — Spanish Friendly Narrator |
| Voice ID | `vFfadXv092ei40kxCwlq` |
| Modelo en interfaz | Eleven v4 |
| Estabilidad / similitud / intensidad de clonación | 50 % / 75 % / 0 % |
| Idioma / archivo | Automático; MP3 mono 44.1 kHz, 128 kbps |
| Toma exacta | `public/brands/axl-rivera/projects/panem-sistema-de-poder/narration.mp3` |
| Duración real | 31.242438 s |
| SHA-256 | `738e4232808fb8cfad84b8e47bd4ff449c44789668580130e09a5bc3d1a10748` |

La primera prueba Multilingual V2 (34.27 s) fue rechazada por pausas y falta de expresividad. Axl aprobó una toma V4 realizada directamente en ElevenLabs; no sustituirla ni cambiar su velocidad. Mantener la interpretación cercana, reflexiva, dinámica y natural, no estilo comercial o tráiler. Usar etiquetas expresivas solo si aportan; no imprimirlas en subtítulos.

Recuperación exacta mediante historial: [run 47702158994](https://github.com/axlriveras/Remotion/actions/runs/47702158994). El archivo coincidió por SHA-256 y no contenía alineación utilizable. Se realizó una transcripción CPU con faster-whisper, sin API de pago: [run 47704671070](https://github.com/axlriveras/Remotion/actions/runs/47704671070), artefacto 16010273054, `elevenlabs-history`. Resultado: 79 de 80 palabras, falta «a» en la transcripción respecto al guion. Revisar el audio y ese resultado antes de consolidar tiempos. No copiar marcas V2, inventar la marca ausente ni presentar subtítulos falsamente exactos. Se recuperaron las 79 marcas observadas del artefacto antes de su expiración y se guardaron como evidencia en opening-alignment-evidence.json. Hay 16 subtítulos provisionales por frase derivados del guion y de límites observados; el componente permite desactivarlos con captions=false. No existe marca independiente para la preposición omitida. Pendiente escuchar la discrepancia y revisar el render de subtítulos. Música, SFX y mezcla editorial pendientes.

### Dirección artística aprobada

Axl encontró planos los primeros gráficos SVG. Eligió una estética **híbrida cinematográfica editorial**: fotografía/matte painting original, recortes de collage, dioramas y profundidad 2.5D simulada, expedientes distópicos, texturas de papel y película, sombras y luces atmosféricas, tipografía condensada y gráficos integrados en los planos. Carbón #111414, rojo #8D1C1C, marfil #E7DDC6 y latón #BD9B65. Evitar imágenes meramente decorativas, exceso de tarjetas, infografías planas, logos o fotogramas oficiales y mapas que parezcan canónicos sin evidencia.

La dirección visual está aprobada, **no el montaje cinematográfico definitivo**. Se creó una prueba local FFmpeg/Pillow de 720×1280 y luego el componente real en Remotion. Los seis planos actuales: Capitolio, dependencia material, recursos, contradicción, red de poder, tesis. [Dirección artística y tiempos](brands/axl-rivera/panem-direccion-artistica.md).

### Archivos activos

| Recurso | Ubicación |
| --- | --- |
| Registro de Studio | `src/Root.tsx`, Axl-Rivera > ARPanemApertura |
| Código vigente | `src/brands/axl-rivera/projects/panem-sistema-de-poder/PanemHybridOpening.tsx` |
| Código anterior | `PanemOpening.tsx` en la misma carpeta (histórico; no registrar de nuevo) |
| Activos | `public/brands/axl-rivera/projects/panem-sistema-de-poder/` (siete JPG, provenance.json y MP3) |
| Integridad / importación / Studio | `scripts/panem-assets.mjs`, `npm run panem:check`, `npm run panem:studio` |
| Render de revisión | `.github/workflows/panem-preview.yml` |

Los nueve archivos están en Git a partir de `40da30d`; el ZIP de la conversación ya no es necesario. No volver a solicitarlo ni regenerar las imágenes aprobadas para solucionar un problema de descarga.

## 5. Abrir y verificar el proyecto

En [la rama de producción](https://github.com/axlriveras/Remotion/tree/feat/axl-rivera-panem), abrir Code > Codespaces. Si ya hay un Codespace en esa rama, comprobar primero que no existan cambios locales que puedan perderse; actualizar solo si procede.

```bash
git status --short
git branch --show-current
git pull --ff-only
npm ci
npm run panem:check
npm run panem:studio
```

Ejecutar pull únicamente estando en `feat/axl-rivera-panem` y con la copia limpia. Si el devcontainer ya instaló dependencias, no repetir npm ci sin necesidad. Abrir el puerto privado 3000 y seleccionar Axl-Rivera > ARPanemApertura. Para una revisión técnica reproducible:

```bash
npm run typecheck
npm test
npm run render:social -- ARPanemApertura out/panem-review/panem-apertura.mp4 --is-production=false
npm run media:verify -- out/panem-review/panem-apertura.mp4 vertical --require-audio
```

El MP4 es una revisión, no material de publicación. Comprobar también fotogramas, audio, tipografía, safe zones, movimiento y derechos. Revisar la licencia de Remotion para producción comercial.

## 6. Siguiente orden de trabajo

- [x] Preparar infraestructura del estudio.
- [x] Investigar y escribir el guion base de Panem.
- [x] Aprobar la toma exacta de voz de la apertura.
- [x] Elegir dirección artística híbrida.
- [x] Incorporar al repositorio los nueve activos y registrar composición.
- [x] Renderizar apertura real y verificar parámetros técnicos y CI.
- [ ] Axl: visualizar la apertura de 32 s desde Studio o el artefacto real y evaluar si alcanza la dirección visual deseada. Revisar el resultado real, no solo el montaje local anterior.
- [x] Rescatar del artefacto la evidencia de las 79 palabras, incorporarla al repositorio y preparar 16 subtítulos provisionales por frase, sin inventar tiempos de palabra.
- [ ] Revisar escuchando la discrepancia y comprobar los subtítulos y cortes reajustados en el render real; no afirmar exactitud definitiva sin escucha.
- [ ] Elevar composición y movimiento de la apertura según feedback; incorporar diseño sonoro original/licenciado, equilibrar mezcla y revisar el corte audiovisual.
- [ ] Adaptar el resto del guion a narración expresiva por capítulos sin reducir profundidad, mantener fuentes y coherencia con la apertura V4. Autorizar cada generación de audio nueva y validar las tomas; no generar toda la voz de golpe sin revisión.
- [ ] Desarrollar el storyboard plano a plano y el documental completo en Remotion, con imágenes, gráficos, subtítulos y música; validar técnica, derechos y arte; revisar publicación con Axl.
- [ ] Integrar el trabajo aprobado a main, archivar evidencia duradera y retirar ramas/workflows temporales auditados.

## 7. Mensaje para continuar en otro chat

> Continúa el proyecto Remotion en el repositorio privado axlriveras/Remotion, rama feat/axl-rivera-panem. Lee docs/continuidad.md, AGENTS.md y los documentos de Panem; verifica el estado actual de Git y retoma la primera tarea pendiente. Conserva la profundidad del guion, la dirección híbrida y la voz exacta aprobada. Continúa en ChatGPT con el conector GitHub y GitHub Actions; no derives a Codex salvo que Axl lo solicite. No repitas configuraciones ni consumas créditos sin autorización. Actualiza el documento de continuidad con avances verificables.

## 8. Índice de documentación

- [Arquitectura general](README.md), [producción](production.md), [framework editorial](editorial-framework.md), [mantenimiento](maintenance.md).
- [Guion y fuentes de Panem](brands/axl-rivera/panem-sistema-de-poder.md), [dirección artística](brands/axl-rivera/panem-direccion-artistica.md).
- [Pull request de producción](https://github.com/axlriveras/Remotion/pull/4). La rama activa y la evidencia de CI tienen prioridad sobre notas históricas.


## 9. Retorno a ChatGPT y ajuste de sincronía

El propietario pidió expresamente no depender de Codex. El punto de partida comprobado fue `abd667e2dbbbc5e73038cd6d509da72079c3c6ab`: los activos originales están en Git y el último [render real](https://github.com/axlriveras/Remotion/actions/runs/47707974967) y su [CI](https://github.com/axlriveras/Remotion/actions/runs/47707975029) finalizaron con éxito. Se descargaron e inspeccionaron los seis fotogramas del artefacto 16012362005: los seis planos cargaron con las imágenes reales y el diseño previsto. Es una comprobación de fotogramas, no escucha o aprobación artística del MP4 completo. Se rescató el ASR de 79 palabras del artefacto 16010273054, confirmado contra SHA-256 del MP3 aprobado. La discrepancia es «necesita a los distritos»: el ASR omitió la preposición. Las 16 frases provisionales usan texto aprobado y marcas de sus límites detectados, sin afirmar sincronización por palabra. Se adelantó la escena de recursos al frame 178 para acompañar «para alimentarse» y el diagrama al frame 495 para acompañar «Entonces». Los rótulos de recursos y tesis se acercaron a los inicios de las palabras detectadas. Los subtítulos se muestran por defecto, pero pueden desactivarse con captions=false. La duración de 32 s y el MP3 se preservan. No se usó Codex ni se hicieron nuevas llamadas de síntesis o transcripción de pago. Falta CI del cambio, revisión visual de captions y escucha de la frase discrepante; no se considera entrega final.

## Identificación de la saga en la apertura

A petición de Axl, se incorpora un rótulo tipográfico original «LOS JUEGOS DEL HAMBRE» en el primer plano, con el Capitolio como fondo, letras marfil, línea latón y acento rojo. La saga es reconocible antes de presentar «PANEM / El sistema de poder». El título de la saga entra desde el frame 0 y permanece plenamente visible entre los frames 9 y 48; se desvanece hasta el 62 mientras aparece el título del ensayo entre 54 y 70. La apertura conserva sus 116 frames iniciales y la duración de 960 frames (32 s); voz, subtítulos provisionales y resto de cortes se mantienen. Se optó por tipografía editorial propia, no por una copia del logotipo oficial, para preservar la identidad del ensayo. Validar legibilidad y convivencia con los subtítulos en frames 30, 56 y 90. No se generó audio ni se incorporaron recursos externos. Pendiente revisión del nuevo render.

## Emblema del sinsajo al inicio

Por solicitud explícita de Axl, el primer plano incluye la ilustración del sinsajo publicada por Pratt Institute (Tim O’Brien, 12 de abril de 2012), descrita como base del cartel y broche de la película de Lionsgate de 2012. Fuente: https://www.pratt.edu/news/the_hunger_games_logo_designed_by_pratt_institute_undergraduate_communicati/. Archivo original JPEG en `public/brands/axl-rivera/projects/panem-sistema-de-poder/references/mockingjay-2012.jpg` (SHA-256 `05ea9b8b6694487f3d15b2e7d8cdd8c83b47f3ea23a16515be96b712021a9258`); procedencia separada en `references/provenance.json`. Se usa el recurso original, no un símbolo recreado con IA. No es el wordmark oficial en inglés. La ilustración aparece sobre el Capitolio, por encima del título en español; conserva su geometría, con fondo oscuro atenuado mediante mezcla screen, movimiento y fundido sincronizados con el rótulo. La entrada «PANEM / El sistema de poder», los 960 frames, las imágenes originales y el MP3 no se alteran. El paquete de nueve recursos original se mantiene intacto; la referencia adicional se versiona y se comprueba con una prueba de hash propia. No se requiere descargar nada desde Studio. Revisión artística y derechos del material de terceros pendientes antes de publicar; no se presume licencia comercial ni asociación con Lionsgate. No se usó Codex ni se consumieron créditos de ElevenLabs.

## Capítulo 02 — El origen del poder

La [CI](https://github.com/axlriveras/Remotion/actions/runs/47709080949) y el [render con emblema](https://github.com/axlriveras/Remotion/actions/runs/47709080974) terminaron correctamente. Se descargó el artefacto 16012751765, se comprobaron sus ocho fotogramas reales y se confirmó MP4 H.264/AAC 1080×1920 a 30 fps, 32 s. El emblema dorado se ve con claridad; el frame 56 mostraba un solapamiento parcial de ambos títulos durante el fundido. Se ajustó a un fundido secuencial (saga termina frame 60, tema comienza 61) sin cambiar la duración, voz ni captions. Queda por comprobar ese ajuste y escuchar el montaje; los derechos del emblema siguen pendientes antes de publicación.

Se creó el siguiente bloque real en preproducción: ARPanemOrigen (52 s provisionales, seis planos, sin narración). Ver [capítulo Origen](brands/axl-rivera/panem-capitulo-origen.md), con texto de Eleven v4, montaje y recursos requeridos. Se reutilizan temporalmente placas de la apertura; faltan nuevas imágenes propias del capítulo, voz aprobada y alineación. El workflow producirá fotogramas de control del capítulo, no una entrega muda definitiva. No hay nuevas llamadas de pago ni Codex. Siguiente paso: revisar los fotogramas y producir una toma aprobada de George antes de ajustar la duración y animación final. No sustituir la apertura aprobada ni fusionar PR #4.

## Producción integral delegada y ejecución manual

Axl solicitó producción autónoma sin informes intermedios ni Codex, con imágenes propias por capítulo. Se cambió la automatización al minuto 40 de cada hora y se ejecutó manualmente. Se verificó el estado 49a46359774369ca3696f6fbfb53bc6707ed5551 y los runs exitosos 47711666958 y 47711667033. Se preparó el guion completo por capítulos y el inventario de 46 placas distintas pendientes, con 7033 caracteres nuevos previstos, sin sintetizar ni generar placas en este paso. [Plan integral](brands/axl-rivera/panem-plan-produccion.md). Se añadió un preflight GET de modelo, voz, coste y saldo con resultado minimizado y pruebas; no llamar síntesis mientras no se confirme seguridad presupuestaria. Próxima ejecución: comprobar preflight y CI, crear placas propias de Origen y Economía en lotes, continuar animaciones, montaje y demás capítulos; si falta una capacidad, registrar bloqueo sin presentar activos planeados como creados. No repetir preflight si continúa en ejecución. El MP3 de apertura y sus activos permanecen intactos.

## Montaje integral y primer lote visual — 6 diciembre 2026

Estado anterior f3f02cced447f4df572830b189a53a0ea0af5bd8: la [CI](https://github.com/axlriveras/Remotion/actions/runs/47714708402) falló por referencia equivocada a origen-voice-v4.txt; corregida a origin-voice-v4.txt y se recalculó la longitud de textos. [Preflight](https://github.com/axlriveras/Remotion/actions/runs/47714708587) GET obtuvo 401/200/401 (modelos/voz/suscripción). Reconoce la voz George; no verifica disponibilidad V4, saldo, tarifa ni ausencia de sobrecoste. No se consumieron créditos nuevos ni se sintetizó. Requiere permisos de lectura de modelos y suscripción en la clave existente, sin compartir el secreto; volver a preflight tras corregirlo.

Se generó un tablero original de seis placas cinematográficas de Origen (ImageGen 5bca6036-49a6-430f-b501-b774f3fba057), recortado y verificado localmente en seis JPEG, de resolución de previsualización 375–376 × 676. Paquete Panem-placas-origen.zip (seis archivos y procedencia), disponible en la conversación; huellas y rutas en origin-art-import.json. **No están todavía en Git**: el conector permite blob base64 pero no lectura directa de binarios de la sesión. Importación segura opcional: node scripts/panem-origin-art.mjs import Panem-placas-origen.zip. No confundir generación con transferencia. Revisar resolución antes de entrega. Un segundo intento que incluyó texto, mapas y paneles no solicitados se descartó; no se incorporó.

Se creó ARPanemDocumental, línea de tiempo de los ocho capítulos y 46 planos únicos del inventario, con texto del guion conservado íntegramente, duración estimada 501 s y animaciones específicas (13 distritos, 24 tributos, cronología de edades, 20 frente a 5 papeletas, diagramas cualitativos y títulos). Las placas ausentes se identifican expresamente con tarjetas de preproducción, no se sustituyen por fondos repetidos. La composición incorpora apertura aprobada con voz y capítulos restantes mudos, no alineados; preview=false bloquea render final. Falta importar las seis placas, crear 40 placas adicionales de calidad suficiente, resolver preflight y generar/alinear audio, sonido, ajustes y render final. La automatización está pausada por decisión del usuario mientras trabajamos en chat. No se usó Codex. CI del nuevo commit pendiente.

### Automatización de sincronía y revisión de la línea de tiempo

Se corrigió el orden visual de las teselas para que 12–18 años preceda a las raciones, manteniendo texto y 46 activos. Se implementó alineación local por capítulo (faster-whisper CPU, sin síntesis ni servicios de pago) con comprobación SHA-256 de cada MP3 aceptado y del guion, salida de evidencias y registro de discrepancias. `scripts/panem-conform.mjs` usa exclusivamente marcas observadas de una transcripción coincidente, recalcula cortes, duración y subtítulos por frases, y bloquea discrepancias para revisión. `PanemDocumentary.tsx` puede reproducir voces ya alineadas y captions por capítulo. No se han producido ni alineado voces nuevas aún; no atribuir a pruebas sintéticas sincronía real. La puerta de candidato exige todas las voces y placas, estado de conformado y `documentary-release-readiness.json` revisado. Nuevo workflow de 46 fotogramas para revisar la composición completa, sin renderizar ocho minutos mudos; se limita el workflow de apertura a sus entradas para ahorrar minutos. La CI y la revisión de la nueva versión se deben comprobar. Continúa el bloqueo de permisos de ElevenLabs y la transferencia de las seis placas; quedan 40 imágenes pendientes. Se descartó otra salida de imagen errónea que mostraba un cartel y un progreso ficticio del 100 %: no corresponde a un render real.

### Diseño sonoro original provisional

Se añadió `npm run panem:score`: síntesis determinista PCM mono 24 kHz, ambiente armónico, texturas y pulsos discretos que cambian por capítulo; la apertura aprobada permanece en silencio de música. Se genera a partir de la duración vigente y no usa muestras, banda sonora oficial, servicios externos ni créditos. El archivo derivado `audio/score.wav` y su manifiesto se ignoran en Git; en Studio se reproduce si existe y `score=true` con ganancia provisional 0.38. El workflow Panem - Ambiente sonoro original produce WAV y SHA-256, no un MP4 final. Regenerar después de conformar voces; revisar escucha, mezcla, dinámica y transiciones antes de candidato. CI y ejecución real del nuevo script pendientes. Las restricciones de publicación, permisos de voz y placas pendientes permanecen.

### Revisión visual real de los 46 planos de preproducción

[Workflow 47716113858](https://github.com/axlriveras/Remotion/actions/runs/47716113858) completado; artefacto 16015970566 contiene 46 PNG de control. Se descargó y examinó la hoja de contacto de los 46 fotogramas: todos los planos existen, pero son marcadores de recursos pendientes, no material cinematográfico final. Detectados solapamiento del título «UNA CAPITAL, TRECE DISTRITOS» con su cuadrícula y anchura excesiva de «ENTRETENIMIENTO». Se ajustó escala tipográfica según la palabra más larga, jerarquía de escenas con gráfico y espacio de reserva. Pendiente comprobar nuevos fotogramas. No confundir esta inspección con aprobación de placas o narración.

## Ampliación de la dirección visual aprobada por Axl — 6 diciembre 2026

El propietario aprobó incorporar personajes y elementos reconocibles de las películas además de las placas originales: Katniss Everdeen para desigualdad y teselas; Snow para concentración del poder y propaganda; Caesar Flickerman para el espectáculo mediático; Haymitch para el patrocinio; agentes de la paz para control territorial; emblemas de distritos cuando sean pertinentes a su economía, y el sinsajo como motivo de identificación. Usar estas referencias con propósito analítico, no como decoración repetitiva. Priorizar fuentes originales o promocionales verificables y autorizaciones/licencias cuando sean necesarias; registrar fuente, obra, titular, uso previsto, estado de derechos y hash de cada archivo incorporado. La aprobación creativa de Axl no equivale a licencia de terceros. No presentar imágenes generadas como fotogramas auténticos ni sustituir la identidad del ensayo. El sinsajo de la apertura ya está incorporado; las demás referencias son **pendientes de investigación, obtención e integración**, no activos existentes. No publicar hasta resolver derechos.

ElevenLabs: el preflight de lectura obtuvo 401 para modelos, 200 para la voz y 401 para suscripción. Axl debe editar la clave existente con acceso de lectura a Models y User, manteniendo Text to Speech, Voices Read e History Read. Conservar las restricciones y verificar que no haya facturación por excedentes; no compartir el secreto, no regenerar ni rotar la clave salvo necesidad. Tras su confirmación, ejecutar de nuevo solo el preflight y comprobar los límites ya documentados antes de cualquier síntesis. No se efectuaron llamadas nuevas de síntesis ni se incorporaron otros recursos en esta actualización.

### ElevenLabs — permisos confirmados y comprobación de tarifa

El propietario actualizó los permisos y confirmó continuar. La repetición de preflight GET (job 146295557569, run 47714708587) obtuvo 200/200/200 en modelos/voz/suscripción, modelo Eleven v4 disponible, George confirmado, suscripción activa, saldo suficiente para 7033 créditos base y excedentes desactivados. La única puerta pendiente es confirmar la tarifa de esa voz profesional. No se ha sintetizado nada. Se añadió una consulta GET a /v2/voices filtrando explícitamente por el ID de George y excluyendo tarifas personalizadas (`include_custom_rates=false`), según https://elevenlabs.io/docs/api-reference/voices/search. Solo habilitar síntesis si el filtro confirma la voz exacta o la metadata confirma tarifa estándar, manteniendo todas las demás condiciones. Si los datos resultan ambiguos, no eludir el límite. Preflight no consume créditos ni imprime datos de cuenta privados.

### Verificación de tarifa real de George

Preflight adicional (run 47717124084, job 146295910165): 200/200/200/200; todas las puertas de modelo, voz, suscripción, saldo, ausencia de excedentes y tamaño pasan, pero George es una voz profesional con sharing.rate=1 y el filtro de voces sin tarifa personalizada no lo confirmó. No interpretar ese 1 como multiplicador de créditos. Se añadió auditoría del historial acotado a la toma original aprobada: coincidencia exacta de voz, texto y SHA-256 del MP3, y diferencia entre recuentos de créditos de esa generación; únicamente se informa el coste observado, sin imprimir identificadores privados ni textos. El coste histórico no equivale por sí solo a una tarifa vigente. No generar aún; verificar resultado y mantener el límite de la clave. No se solicitó nueva clave ni permisos adicionales.

La búsqueda por filtros no devolvió la toma aprobada en el run 47717260742. Se descargó el artefacto de recuperación original y se verificó que su metadata referencia la toma exacta y el SHA-256 de apertura. Se reemplazó la búsqueda por GET directo del historial de esa toma y su MP3, manteniendo comparación de voz, texto, modelo y hash. Aún sin síntesis ni consumo. No publicar el identificador ni datos de cuenta.

El GET de la toma directa (run 47717385143) respondió, pero no superó la comparación de todos sus metadatos. Para evitar descartar un registro con metadata parcial, la comprobación final registra booleanos de coincidencia de ID/voz/texto/modelo y verifica de nuevo el SHA-256 del MP3; solo informa créditos históricos de un audio idéntico. No se relaja la puerta de síntesis ni se imprimen datos crudos. No repetir búsquedas sin evidencia nueva.

El historial directo del run 47717453601 comprobó el hash exacto, pero devolvió metadata incompleta y sin delta de créditos. No es posible usar ese registro para inferir tarifa; no volver a consultarlo sin datos nuevos. Se corrige además una comprobación excesivamente restrictiva: la documentación de /v2/voices define `include_custom_rates=false` como filtro que excluye voces de tarifa personalizada. La presencia del ID exacto en esa respuesta (no un valor ambiguo de sharing.rate) es la evidencia que puede confirmar tarifa estándar. Se elimina el GET de historial de cada preflight para evitar llamadas redundantes. Si la voz no figura en esa lista, detener síntesis y consultar el multiplicador visible en la interfaz; no interpretarlo por inferencia. Se mantiene el límite 15000 y excedentes desactivados.

## Narración integral y referencias de la saga — 6 diciembre 2026

**Voz desbloqueada.** Preflight definitivo [47717518469](https://github.com/axlriveras/Remotion/actions/runs/47717518469): todos los controles de lectura pasaron, incluido el listado de voces con tarifas estándar; Eleven v4 disponible, saldo suficiente y excedentes desactivados. Axl autorizó continuar con el límite existente de 15 000 créditos. Se ejecutó un lote de producción separado de CI, en rama auxiliar `chore/panem-voice-authorized-20261206`, autorizado y limitado a una sola creación de rama y primera ejecución, sin reintentos. [Run de síntesis 47717653171](https://github.com/axlriveras/Remotion/actions/runs/47717653171): siete capítulos, 7033 caracteres, cargo real 3094 créditos según cabecera character-cost (321/412/498/489/563/524/287). Se conservaron los siete MP3 y manifest con SHA-256 en `public/brands/axl-rivera/projects/panem-sistema-de-poder/voice/`, copiando los blobs verificados desde `1199ff558d0085b1d8e1a64d589c76c3345128f4` sin regenerar. El MP3 de la apertura permanece exactamente igual. No se compra saldo ni se cambian suscripciones. Las nuevas tomas aún requieren revisión audiovisual. No ejecutar otra vez el lote ni repetir síntesis. El workflow de alineación CPU se activa con las nuevas voces; se permite alinear fuentes generadas con hash y texto verificados para revisión, sin darles aprobación de escucha. La composición integral todavía requiere conformado temporal y placas; no es video final.

**Referencias auténticas.** [Run 47717827711](https://github.com/axlriveras/Remotion/actions/runs/47717827711) obtuvo cinco carteles promocionales publicados por Lionsgate y acreditados por CBS News: Katniss (2012), Snow, Caesar, Haymitch y Katniss en vestuario ceremonial (2013). Se verificaron archivos y SHA-256, se copiaron desde la rama auxiliar `f6f2595053d13f0ec14f0c4b8cf7b6b3a5ed52fa`, y se vincularon a cinco planos concretos del montaje. El componente muestra los carteles completos, identificados como referencia promocional, exclusivamente cuando preview=true, conservando el fondo y el gráfico informativo. No se contabilizan como las 46 placas originales; no hay licencia de publicación comercial verificada. Las referencias de agentes de la paz y emblemas de distritos, y las 40 placas restantes siguen pendientes. Las seis imágenes de Origen continúan en ZIP de conversación, pendientes de transferencia y revisión de resolución. Automatización de ChatGPT permanece pausada mientras Axl trabaja aquí. Próximo paso: obtener evidencias de alineación y conformar tiempos/subtítulos; no sintetizar audio nuevamente.

## Conformado del audio real y revisión — 6 diciembre 2026

El repositorio ahora es público (verificado vía API). Los carteles ya versionados no son privados por mostrarse solo en preview, ni la aprobación artística otorga licencia de redistribución. No incorporar nuevas imágenes de terceros sin revisión de derechos; revisar las referencias ya existentes. Se eliminó del código actual un auxiliar obsoleto que contenía el ID de una toma de historial; el historial anterior de Git puede conservarlo. No se han cambiado secretos ni visibilidad del repositorio.

La alineación CPU [47717968183](https://github.com/axlriveras/Remotion/actions/runs/47717968183), artefacto 16015838853, terminó para las siete voces. Se preserva íntegra la evidencia JSON. Las discrepancias incluyen cifras, ortografía de nombres y ordinales, y casos a escuchar (red productiva, pronunciaciones, plural, inserción y detección final inesperada en Información). El conformador por grupos de marcas observadas conserva los tiempos originales; no inventa marcas individuales para palabras agrupadas. Genera captions editoriales por frases y usa límites observados para los cortes de los 46 planos. Los casos ambiguos quedan marcados como observed-needs-listening y la composición como observed-review-not-release. No se recorta audio ni se declara correcta una palabra sin escucha. No se ha regenerado ninguna toma. El estado de entrega permanece bloqueado hasta completar placas, escucha, revisión de derechos y mezcla.

### Control técnico y visual del montaje conformado

[Commit 7696cb1](https://github.com/axlriveras/Remotion/commit/7696cb12a81a1e3deb4459231791d1611ef05adb): 15308 fotogramas, 510,267 s (8:30), siete audios nuevos sincronizados y 225 bloques de captions; siete diferencias que requieren escucha distribuidas en Economía, Teselas, Juegos e Información. Se comprobaron las ocho fuentes MP3 contra sus SHA-256. La [CI 47719064377](https://github.com/axlriveras/Remotion/actions/runs/47719064377) y [revisión de 46 fotogramas 47719064424](https://github.com/axlriveras/Remotion/actions/runs/47719064424) pasaron. Inspeccionadas las 46 imágenes de control: títulos y gráficos visibles, cinco carteles cargados; faltan placas de fondo, no es aprobación estética final. Se regeneró el ambiente original para los tiempos reales ([47719064367](https://github.com/axlriveras/Remotion/actions/runs/47719064367), SHA-256 en documentary-audio-qa.json). Se produjo localmente una mezcla de revisión con las ocho voces y ambiente, ganancia 0,38, pico digital -1,04 dBFS sin saturación de muestra; falta escucha. No se versionan archivos derivados finales. También se creó una prueba audiovisual local de Origen de 48,4 s/540×960/30fps con las seis placas originales previamente generadas, narración real y 22 bloques de subtítulos, mediante FFmpeg/Pillow, no mediante Remotion; revisados seis fotogramas. La prueba está en la conversación como Panem-capitulo-origen-previsualizacion.mp4. Las placas de Origen siguen en el ZIP local, no en Git; la red de este entorno no pudo resolver github.com para clonar. Se conserva el importador seguro y quedan pendientes la transferencia, resolución final de arte, escucha y nuevas placas. No se usó Codex ni nuevos créditos. El repositorio es público; no incorporar nuevas referencias de terceros sin resolver derechos. No reactivar automatización sin indicación de Axl.

## Primer corte completo local — revisión conjunta

Axl solicitó terminar un primer corte integral y concentrar las correcciones artísticas después de verlo. Se ha generado **Panem-primer-corte.mp4**, de principio a fin, con 15308 fotogramas, 510.266667 s (8:30), H.264 720×1280 a 30 fps y AAC mono 48 kHz. SHA-256 597509892a94a5c5e4384ce63cd5c3db266b9f940701906cfdbfbe9f7198f28f. La exportación conserva la apertura aprobada renderizada en Remotion, y compone los siete capítulos restantes con el timeline real del commit a21608c77086c0e97fa2acf3c0014266e7c360a9 mediante FFmpeg/Pillow local, porque el entorno no puede resolver github.com ni transferir archivos binarios directamente al repositorio. **No es un render integral nativo de Remotion ni una versión final para publicar.** Se usaron las ocho voces existentes, 225 cues de los capítulos más 16 de la apertura, y el ambiente original previamente conformado; no hubo nuevas llamadas de ElevenLabs. Se comprobaron las 46 huellas únicas de fondos, 10 fotogramas del MP4 completo y los parámetros de video/audio mediante FFprobe/FFmpeg; pico de muestra -1,4 dBFS. Falta escucha integral y siete discrepancias de ASR siguen abiertas.

Para completar el corte sin marcadores vacíos se usaron seis imágenes originales de Origen, ocho nuevas placas fotográficas de Economía (ImageGen, generación a500d614-2230-47f1-a021-b94b87196093), una ilustración conceptual IA de un agente y 31 ilustraciones editoriales procedurales específicas. Se utilizaron los cinco carteles promocionales ya registrados, como referencias de revisión, sin agregar nuevos archivos de terceros en Git. Los recursos no fotográficos son una decisión provisional para permitir la revisión conjunta: no se afirma que todos los planos tengan fotografía cinematográfica final. Los intentos de generación que devolvieron carteles completos en lugar de placas separables no se incorporaron como carteles nuevos. El MP4 y el ZIP **Panem-recursos-primer-corte.zip** están disponibles en la conversación, no versionados en Git. El ZIP contiene los 46 fondos en sus rutas previstas y manifiesto con SHA-256; todos comprobados localmente. Importador preparado: `node scripts/panem-first-cut-art.mjs import Panem-recursos-primer-corte.zip`; se limita a los archivos del manifiesto fijado por hash y no sobrescribe fuentes distintas. Los fondos siguen pendientes de transferencia. La copia local es el punto de partida para las correcciones solicitadas por Axl. Mantener PR #4 abierto y la automatización pausada; no regenerar voz, no publicar el corte, no fusionar ramas. Revisar recursos fotográficos de resolución baja, ritmo, animaciones, mezcla, subtítulos y derechos antes de la versión definitiva. Evidencia en `first-cut-local-review.json`.

## Segundo corte — enriquecimiento cinematográfico

Axl aprobó la apertura pero observó monotonía posterior. Se revisó el guion y las 46 secuencias sincronizadas. El corte local v2 conserva el audio AAC del primer corte bit a bit (hash de paquetes SHA-256 9652ccfc4631c2eba47735d915989f559c06e3d003dd2b600e7f5e0820de948a), los 15308 fotogramas y los tiempos del guion. Se ensamblaron 105 segmentos, con 70 insertos y 121 cambios visuales después de la apertura (incluye las secuencias originales conservadas; no equivale a 121 fotografías únicas). Se seleccionaron 22 recreaciones generadas nuevas, escenas a pantalla completa, planos de detalle, carteles ya existentes, y gráficos separados de 4, 20 y 5 papeletas, así como referencias editoriales a Juvenal, Collins y Hume. Se conservaron las marcas de captions y se identificaron las recreaciones conceptuales, sin incorporar archivos nuevos de terceros. Se inspeccionaron 34 fotogramas del MP4 de salida. El resultado es `Panem-segundo-corte.mp4` (720×1280, 30 fps, 510.267 s, 468330496 bytes), entregado en la conversación. La exportación usa FFmpeg/Pillow local; no afirmar que sea render integral nativo de Remotion. El paquete local `Panem-segundo-corte-recursos.zip` contiene EDL, imágenes preparadas y subtítulos ASS con hashes, no está en Git. `second-cut-local-review.json` registra huellas y estado. Se deben importar los recursos y reproducir el EDL en Remotion, revisar las siete discrepancias ASR previas, la escucha, la iconografía/interpretaciones conceptuales y los derechos de los carteles ya presentes en el repositorio público. No se sintetizó voz adicional. Mantener PR #4 abierto, sin publicar ni fusionar; no reactivar automatización sin indicación del usuario.

## Tercer corte — motion graphics (revisión)

A petición de Axl se sustituyeron 15 tramos del segundo corte por gráficos animados, 6809 fotogramas (226,967 s), sin modificar apertura, guion, voces ni mezcla. Las entradas de texto, diagramas y recuentos se animan con las marcas observadas; 4/20/5 papeletas, 12 pares de tributos, flujos conceptuales y selección de encuadres, sin inventar probabilidades, cuotas ni fronteras. Exportación local `Panem-tercer-corte-motion.mp4`: 15308 fotogramas, 510,267 s, 540×960, 30 FPS, 36 495 659 bytes. SHA-256 en `third-cut-local-review.json`; el hash de paquetes AAC es idéntico a v2. Verificados recuentos de segmentos y 25 fotogramas de salida. Cero créditos de ElevenLabs. Resolución de revisión móvil, no un render nativo integral. Se conserva `Panem-motion-recursos.zip` con scripts, línea de tiempo y clips. `Panem-motion-remotion.zip` contiene exclusivamente los 15 insertos y su manifiesto, hashes fijados; importación: `node scripts/panem-motion-review.mjs import Panem-motion-remotion.zip`. Se añadió una capa condicional de revisión en ARPanemDocumental que muestra clips mudos con captions ya impresos solo si están presentes, después de los captions base y antes de la exportación de revisión. No cambia el guard de publicación; el audio sigue siendo el de las fuentes de la composición. Los clips aún no están en Git ni se ha validado su reproducción nativa; no afirmar que el proyecto completo v2/v3 está integrado. Para entregar a 1080×1920 se necesita reconstruir/importar edición y motion graphics a resolución final, verificar derechos de carteles y revisar ASR/escucha. No modificar automatización pausada ni fusionar PR.

## Cuarto corte — dirección cinematográfica aprobada

Axl aprobó el fragmento de Teselas con papeles físicos, fotografía a pantalla completa y tipografía editorial. Se aplicó esta dirección a 23 intervalos (8450 fotogramas), manteniendo los 960 fotogramas de apertura y la sección aprobada [7357,8245). Exportación local `Panem-cuarto-corte-cinematografico.mp4`: 15308 fotogramas, 540×960, 30 FPS, 49 742 103 bytes. El hash de paquetes AAC coincide con v2/v3. Se inspeccionaron 49 fotogramas de salida; cero créditos nuevos. SHA-256 y límites en `fourth-cut-local-review.json`. El ZIP de revisión `Panem-cuarto-corte-remotion.zip` incluye 38 clips mudos, audio y manifiesto comprobados localmente. La nueva composición `ARPanemCorte4Revision` permite reproducir esos clips en Remotion tras importarlos localmente con `node scripts/panem-cinematic-review.mjs import Panem-cuarto-corte-remotion.zip`. No se han subido binarios a Git; no se ha probado todavía la reproducción nativa. No equivale a reconstrucción editable nativa ni entrega Full HD. Los clips ya tienen subtítulos impresos. Quedan escucha, siete discrepancias ASR y derechos de las referencias. No fusionar ni publicar ni reactivar automatización sin autorización.

## Quinto corte — corrección de detalles

Tras la observación de Axl de que V4 todavía necesita correcciones, se realizó V5 local con 14 intervalos sustituidos (9063 fotogramas), 30 clips de montaje y 15308 fotogramas totales. Ajustes: recuento de 24 tributos sin mostrar cero como total, tiempos de presentación de datos, rótulos conceptuales, contraste y subtítulos uniformados en los intervalos intervenidos, narrativa de vigilancia y desigualdad, referencias tipográficas a Collins/Hume, selección de imágenes y flujo de dependencia material hacia el Capitolio. Se mantienen los clips originales de apertura [0,960) y Teselas aprobadas [7357,8245). Exportación `Panem-quinto-corte-pulido.mp4`, 57 439 279 bytes, 540×960, 30 FPS, 510,266667 s. FFprobe comprobó todos los segmentos y 15308 fotogramas; SHA-256 de paquetes AAC idéntico a V4, cero créditos nuevos. Se examinaron 19 fotogramas de salida, disponibles en `Panem-quinto-corte-revision.jpg`. El archivo y el código local de corrección permanecen en la conversación; no se ha subido el binario a Git ni reconstruido la V5 nativamente en Remotion. No afirmar revisión audiovisual integral ni aprobación definitiva. Quedan escucha, siete discrepancias ASR, derechos de referencias, integración nativa y render Full HD. Mantener PR abierto y automatización pausada. Evidencia en `fifth-cut-local-review.json`.

## Sexta revisión — diagnóstico fotográfico y cambio de dirección

Axl identificó como principal defecto la repetición de recreaciones generadas y su saturación de elementos. Se revisó la hoja de contacto V5 y su código local: las placas 25 (familia/teselas) y 35 (plaza/vigilancia) aparecen en cuatro llamadas directas a photo() cada una; las 21 y 17, en tres cada una, aparte de recortes y secuencias heredadas. No equivale a un recuento completo de apariciones del MP4. Se documentó una dirección de fotografía sobria de un sujeto o acción focal, sin collage, sin ornamentación artificial y sin reutilización en bloques no contiguos, y una lista de 16 intervalos prioritarios de reemplazo en `docs/brands/axl-rivera/panem-revision-fotografica.md`. Mantener los tiempos y voces; primero probar la dirección con planos específicos y luego sustituir los recursos, no volver a animar sobre las mismas placas. Por ahora se ha hecho diagnóstico y planificación, no nueva generación ni render. La automatización sigue pausada, el PR sigue abierto.

## V6 — identidad visual de la saga, revisión de selección

Axl precisó que la sobriedad no debe convertir Panem en una distopía genérica. Contrastar cada plano con el guion y el glosario oficial https://www.thehungergames.com/glossary ; las notas de producción de la película de 2012, https://cinemovie.tv/index.php/behind-the-scenes/the-hunger-games-movie-production-notes , describen uniformes blancos de los agentes de la paz, ropa de trabajo gris/azul grisácea del Distrito 12 y moda más expresiva del Capitolio. Distinguir adaptación cinematográfica de canon textual. Un objeto cotidiano es válido como inserto contextual, no como prueba de autenticidad del mundo. Para identificar personajes usar las referencias promocionales ya obtenidas con procedencia y derechos pendientes, nunca una recreación presentada como fotograma. Mantener Katniss, Caesar, Haymitch y Snow vinculados a su función narrativa (caza/vencedora, entrevistas, patrocinio/mentoría y autoridad mediática). No confundir la iconografía rebelde y la del régimen.

Selección local actualizada en panem-v6-work/revise.py: 35 intervalos de edición preparados y fotogramas de diseño regenerados. Diez fotografías IA nuevas seleccionadas para un único intervalo cada una; se excluyó el guardia militar gris y la mesa de lujo vacía. Se usa provisionalmente un recorte de la ilustración previa del agente con casco blanco (no es imagen oficial, resolución limitada; revisar antes de entrega). Se descartaron el estandarte inventado, una variante de cerca casi idéntica y las nuevas generaciones que no correspondían al encargo. Se prepararon cuatro retratos promocionales ya existentes (Katniss, Caesar, Haymitch, Snow) con encuadre mayor; no se han adquirido otros archivos de terceros. Las fotos de objetos y ambientes van identificadas como recreaciones conceptuales y apoyan escenas con anclaje narrativo. El intervalo de los vencedores usa la referencia de Katniss en vez de una mesa vacía; la introducción del control informativo usa Snow y continúa con la operadora. Quedan pendientes el render completo V6, la revisión de planos heredados para evitar duplicados globales y la fidelidad del casco provisional, así como Full HD, integración editable nativa, escucha y derechos. No se han modificado las voces ni generado créditos nuevos. Archivos locales, no binarios versionados. No publicar ni fusionar.


## Retorno editorial (decisión del propietario)

Axl rechazó la dirección de videojuego V9 y aprobó continuar con la estética fotográfica de la apertura híbrida recuperada (artefacto 16033875994, 960 frames, 1080×1920). Se conserva V9 como respaldo sin nuevos cambios. Nueva rama feat/panem-editorial-por-partes desde d11fe5798e7cfa9ef3a2f55af7ecbb402e67c10b. Trabajar bloque a bloque, aprobar antes de avanzar. Primera prueba 02A [960,1541), 19.37 s con voz original, fotografía de archivo y mapa editorial de referencia. Generación de ruinas descartada por collage, mapa provisional. Render local 540×960, no nativo; recursos nuevos en paquete local con SHA-256, composición editable lista para importar. Revisar con el propietario antes de 02B. Ver docs/brands/axl-rivera/panem-editorial-por-partes.md. Apertura sin cambios. No fusionar main ni publicar.


02A aprobada por Axl: conservar render SHA-256 6e3294fea3674e3db9f8429ccd590cd7d0f49feb6959f4d3550883564ab9ef6c y código intactos. Se entrega 02B [1541,1864), 323 frames, fundación y Días Oscuros, fotografía conceptual y gráfico de 13 distritos, voz original. Video local 540×960 revisado y unión de origen 02A+02B 904 frames sin recodificar video aprobado. Componente independiente ARPanemEditorialParte02B, importación ZIP verificada por huellas; binario local y render nativo pendientes. Siguiente 02C solo tras aprobación 02B. No volver a V9. No publicar ni fusionar.


02B aprobada explícitamente. 02C [1864,2412) 548 frames, cierre de origen con Tratado y ritual, foto IA original de cosecha y motion editorial. 10 fotogramas inspeccionados. Capítulo completo 1452 frames/48.4 s, voz original y 904 frames aprobados idénticos por framemd5. Recursos ZIP locales, composición ARPanemEditorialParte02C y ensamblaje ARPanemEditorialRevisionC, render nativo pendiente de importar fotos. Aprobación 02C pendiente; próximo tramo 03A tras aprobación. CI del commit 70b0265 pasó (48078944406 y 48078944378). Mantener V9 como respaldo; no fusionar ni publicar.


02C aprobada por el propietario (SHA-256 67d8bbc00daa14db01ed17e678571df9b9d76fa20db026ae30219b971f975d0e), capítulo origen completo aprobado. Se entrega 03A [2412,3137), 725 frames/24.167 s con narración original, foto nueva taller tecnología, foto mina recuperada, tres ilustraciones editoriales y cierre sobre papel. Render local 540×960 decodificado y 10 fotogramas revisados; código de capítulos aprobados intacto. Composición ARPanemEditorialParte03A, ensamblaje ARPanemEditorialRevision03A; fotos locales ZIP y SHA-256, pendiente render nativo. CI anterior 48082951403 y 48082951563 correcto. Próximo 03B solo tras aprobación. No publicar ni fusionar.


03A aprobada por el propietario (SHA-256 3b7450b1dc01030bdeaef8d6da2a26aa6ca82086e82d78195ff90b25f765dbfb); se mantiene intacta. 03B [3137,3574), 437 frames/14.567 s, mesa austera y banquete fotográficos, títulos arriba, corte por composición, voz intacta. Diez fotogramas revisados y unión 03A+03B 1162 frames con 725 frames aprobados idénticos. Composición ARPanemEditorialParte03B y ensamblaje ARPanemEditorialRevision03B; placas locales ZIP con SHA-256, render nativo pendiente. CI anterior 48086542407 y 48086542543 correcto. Siguiente 03C tras aprobación, no publicar ni fusionar.


03B aprobada por Axl. Se entrega 03C [3574,4239), 665 frames/22.167 s, foto industrial y gráficos editoriales cualitativos, narración original. Capítulo economía completo 1827 frames/60.9 s, 1162 frames aprobados idénticos por framemd5; render local 540×960 sin errores. Composición ARPanemEditorialParte03C y ensamblaje ARPanemEditorialRevision03C; placas locales ZIP y render nativo pendiente. CI anterior 48087992868 y 48087992873 correcto. Aprobación 03C pendiente; avanzar 04A solo tras aprobación. No fusionar ni publicar.


03C y capítulo economía aprobados por Axl, huella del archivo continuo verificada. 04A [4239,4707), 468 frames/15.6 s, nueva foto joyería, ilustración arquitectónica y textura propia de papel, voz original, diez fotogramas revisados y render local decodificado. Composición ARPanemEditorialParte04A y ensamblaje ARPanemEditorialRevision04A; placas locales ZIP con huellas. CI anterior 48089414270 y 48089414153 correcto. 04A pendiente de aprobación y render nativo con recursos; 04B después de visto bueno. Mantener intacta la línea aprobada, no fusionar ni publicar.


04A revisión 2: se reemplaza exclusivamente el Distrito 2 (últimos 152 frames) por ilustración detallada de cantera/fortaleza. Panem-Parte04A-Distrito2-Ilustrado.mp4 468 frames, 15.6 s, primeros 316 frames idénticos por framemd5, audio AAC original idéntico por hash. ZIP completo de dos placas con huellas y componente editable actualizado; render nativo pendiente. Mantener estado en revisión hasta aprobación del propietario; 04B después. No publicar ni fusionar.


04A revisión 3: el propietario prefiere la placa hiperrealista de Distrito 2 (41d7e770-20c3-4f51-8577-0cd86a892d39). Se actualiza solo el intervalo [4555,4707), 152 frames; los 316 frames previos y audio de 04A permanecen idénticos. Video local verificado 15.6 s, ZIP nuevo y composición equivalente. Render nativo pendiente. Foto aprobada, montaje todavía en revisión; seguir estética hiperrealista, no adelantar 04B sin aprobación. No publicar ni fusionar.
