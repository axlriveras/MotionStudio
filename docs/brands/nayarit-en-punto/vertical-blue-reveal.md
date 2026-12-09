# Nayarit en Punto — Blue Echo Reveal V2

Composición `NEPVerticalReveal`: 1080 × 1920, 30 FPS, 225 frames, 7.5 segundos. Ajuste de movimiento a partir de la referencia aportada por el propietario: separación de seis placas, giro de la pila en profundidad, transición luminosa y entrada escalonada del nombre. El cierre negro se conserva por preferencia del propietario. No incorpora marcas, interfaz, música ni imágenes de la referencia.

## Arte y timing

- 0–26: iluminación gradual del símbolo aislado.
- 27–82: despliegue escalonado de las cinco placas posteriores.
- 83–103: exhibición de la pila luminosa.
- 104–145: convergencia, giro completo de 360 grados y estelas ópticas; destello alrededor del frame 127.
- 146–182: desplazamiento del símbolo a su posición original y aparición escalonada de los recortes tipográficos.
- 183–224: firma completa y legible.

La máscara del símbolo y el wordmark provienen de recortes del PNG oficial (720 × 417, SHA-256 ed44c61ff15e9deffd50bcf3103e6f1f3bf437774d064fed7978a9c4eb5afe18). Se preservan su forma y posiciones relativas al final. Cobalto/cian y plata son tratamientos de escena; no se sustituye el activo de identidad. No se utilizan fuentes reconstruidas, material generado por IA, dependencias nuevas ni servicios externos.

## Código y revisión

`BlueScene.ts` implementa Canvas 2D determinista con una pila proyectada ortográficamente desde coordenadas de profundidad, orden de capas por orientación, contornos derivados del alfa original, espesor aproximado por planos, desenfoque de muestras temporales y transición luminosa. `VerticalBlueReveal.tsx` vincula este motor a los frames de Remotion. El registro usa las constantes exportadas, por lo que la duración se actualiza automáticamente. `shot-plan.json` documenta la toma. Las otras composiciones no se modifican.

El módulo exacto revisado (blob Git d2be1824f2a076896f80c47cf8f59296608d8784) fue comprobado con TypeScript estricto y renderizado localmente con Chromium/FFmpeg a 540 × 960, H.264, 30 FPS, 225 frames y 7.5 s; la decodificación completa no arrojó errores. La previsualización no tiene audio. No se ha ejecutado el render nativo de Remotion ni se ha comprobado la composición a resolución final; las dependencias y binario de Remotion no están disponibles localmente. Pendientes la revisión del propietario y el render nativo a 1080 × 1920. No se versiona el MP4.

```bash
npm ci
npm run typecheck
npm run film:plan -- src/brands/nayarit-en-punto/projects/vertical-blue-reveal/shot-plan.json
npm run dev
npm run still -- NEPVerticalReveal out/nep-blue-mid.png --frame=95
npm run still -- NEPVerticalReveal out/nep-blue-spin.png --frame=127
npm run still -- NEPVerticalReveal out/nep-blue-end.png --frame=224
npm run render:social -- NEPVerticalReveal out/nep-blue.mp4
npm run media:verify -- out/nep-blue.mp4 vertical
```
