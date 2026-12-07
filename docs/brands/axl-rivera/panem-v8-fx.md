# V8 FX — textura y profundidad

El usuario aprobó la dirección inicial, solicitó textura, VFX y profundidad. ARPanemV8FX conserva narración, duración y beats. Se añade material de madera procedural con mapa de relieve, polvo 3D, partículas ópticas, grano temporal determinista, viñeta y luz lateral. La fotografía de urna con atmósfera se importa localmente como artwork/v8/reaping-bowl-fx.jpg; no es fotograma de película. No se incorpora humo pesado, destellos excesivos ni partículas sobre las cifras. El encuadre del render nativo anterior recortaba papeletas: se corrige el FOV efectivo mediante distancia y orientación explícita; los grupos 20 y 5 usan escala idéntica, separación y misma profundidad de plano. El render anterior sigue disponible como revisión histórica. El código se prueba en CI sin foto/sonido local; la prueba local completa es una revisión de dirección, no prueba de integración nativa. No se publica ni se fusiona. Pendiente QA visual de los renders nuevos.


## Recursos del piloto
El paquete `Panem-V8-FX-recursos.zip` contiene la fotografía de ambiente y la cama sonora original. `npm run panem:v8:import -- /ruta/Panem-V8-FX-recursos.zip` valida la huella de ambos archivos antes de copiarlos. El paquete no es un corte final ni se incluyen activos de terceros. El render native 3D sin ellos sigue siendo una prueba separada.
