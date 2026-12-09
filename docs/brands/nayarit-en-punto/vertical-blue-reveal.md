# Nayarit en Punto — Blue Echo Reveal

Composición `NEPVerticalReveal`: 1080 × 1920, 30 FPS, 195 frames, 6.5 segundos. Nueva dirección basada en la referencia audiovisual aportada por el propietario: multiplicación de la silueta, luz azul/cian, convergencia y revelación tipográfica. No incorpora el logo PayPal, la interfaz, la música ni los fotogramas de referencia.

## Arte y timing

- 0–20: iluminación gradual del símbolo aislado.
- 21–70: cinco capas escalonadas en profundidad aparente.
- 71–84: máxima separación y reflejos de vidrio azul.
- 85–118: convergencia de los ecos.
- 104–151: alejamiento y aparición de las dos líneas originales.
- 152–194: firma completa y legible.

La máscara del símbolo y el wordmark provienen de dos recortes del PNG oficial (720 × 417, SHA-256 ed44c61ff15e9deffd50bcf3103e6f1f3bf437774d064fed7978a9c4eb5afe18). Al final ambos recuperan sus posiciones relativas y escala común. Azul/cian y plata son un tratamiento de escena solicitado para esta prueba, no una nueva versión de identidad. Se mantiene intacto el activo original. No hay texto recreado, material generado por IA, nuevos paquetes ni servicios externos.

## Código y revisión

`BlueScene.ts` implementa el render Canvas 2D determinista: bordes derivados del alfa, reflejos recortados, capas con perspectiva aparente, fondos y luces suaves. `VerticalBlueReveal.tsx` integra el mismo código con los frames de Remotion y espera la carga del PNG. `shot-plan.json` documenta la toma. Se preservan las composiciones anteriores.

Se ejecutó TypeScript estricto sobre BlueScene.ts en el entorno local y se renderizó el mismo módulo (blob Git 76c892c28653dfbfcf7eda0d83106cd279689b6a) con Chromium/FFmpeg, a 540 × 960, 30 FPS, 195 frames, H.264, 6.500 s. Ocho fotogramas revisados visualmente; decodificación completa del MP4 sin errores. La prueba es silenciosa para valorar primero la dirección de movimiento. No es un render nativo de Remotion: no estaban disponibles sus dependencias instaladas ni su binario local. Pendientes la compilación del wrapper y Root en el repo, render nativo de 1080 × 1920 y aprobación del propietario. No se versiona el MP4.

```bash
npm ci
npm run typecheck
npm run film:plan -- src/brands/nayarit-en-punto/projects/vertical-blue-reveal/shot-plan.json
npm run dev
npm run still -- NEPVerticalReveal out/nep-blue-mid.png --frame=80
npm run still -- NEPVerticalReveal out/nep-blue-end.png --frame=194
npm run render:social -- NEPVerticalReveal out/nep-blue.mp4
npm run media:verify -- out/nep-blue.mp4 vertical
```
