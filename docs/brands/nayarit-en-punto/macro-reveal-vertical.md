# Nayarit en Punto — Macro Reveal Vertical V5

## Dirección aprobada
Una toma de seis segundos, 30 FPS, composición vertical 1080 × 1920. Cámara macro que recorre las dos formas del símbolo y las letras serif originales antes de revelar frontalmente la marca. Fondo negro, sin planeta ni monumentos. La V4 aprobada se conserva en el historial anterior a los cambios V5.

## V5
El PNG oficial de identidad se conserva intacto (SHA-256 ed44c61ff15e9deffd50bcf3103e6f1f3bf437774d064fed7978a9c4eb5afe18). La reconstrucción tridimensional usa su máscara alfa, no tipografía sustituta. Se duplica la resolución del campo de distancia, se suavizan las normales laterales y se emplea un bisel de .021 unidades, reflexión de softbox, microtextura y rolloff tonal. Plata satinada con reflejos cálidos y fríos: tratamiento exclusivo de esta intro, no cambio del logo corporativo. La cámara y duración de V4 no se alteran.

## Revisión de la prueba audiovisual
Se exportó de forma independiente por CPU una prueba H.264/AAC de 720 × 1280, 180 fotogramas, 30 FPS, 6.000 s. FFmpeg decodificó el archivo completo sin errores. Audio estéreo 48 kHz, sintetizado localmente con ruido filtrado y osciladores originales; -13.7 LUFS integrados, pico verdadero -1.4 dBTP. No se usaron API de pago ni materiales musicales de terceros. Se revisaron ocho posiciones temporales de prueba y el cierre codificado. La prueba CPU usa su propio campo de distancia euclídeo y postprocesado de profundidad de campo/halación, por lo que no prueba identidad píxel a píxel con la versión GLSL. Quedan pequeñas irregularidades en macro debidas a la resolución del PNG de origen.

## Cues
- 0–2.1 s: ambiente grave y textura de desplazamiento suave.
- 2.5–5.1 s: desplazamiento sonoro en ascenso.
- 3.80, 4.18, 4.68 s: tres notas originales; acento grave en 4.68 s.
- 5.65–6 s: cola y salida progresiva.

## Estado
La composición nativa NEPMacroRevealVertical incluye los cambios de material y contorno, pero el audio y los pases ópticos de la prueba independiente aún no están integrados. No se ejecutó TypeScript ni render nativo WebGL en esta sesión. Pendiente validar en el entorno instalado antes de fusionar o considerar máster de publicación. No se registran renders en Git.

```bash
npm run typecheck
npm run film:plan -- src/brands/nayarit-en-punto/projects/macro-reveal-vertical/shot-plan.json
npm run still -- NEPMacroRevealVertical out/nep-v5-macro.png --frame=27 --gl=angle
npm run still -- NEPMacroRevealVertical out/nep-v5-mid.png --frame=81 --gl=angle
npm run still -- NEPMacroRevealVertical out/nep-v5-final.png --frame=179 --gl=angle
npm run render:social -- NEPMacroRevealVertical out/nep-v5.mp4 --gl=angle
npm run media:verify -- out/nep-v5.mp4 vertical
```
