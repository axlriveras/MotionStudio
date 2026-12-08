# Nayarit en Punto — Aurora Orbital V3

## Dirección
Revelación cinematográfica de estudio, 7 segundos (1920 × 1080, 30 fps, 210 frames). Inspirada en la escala de las introducciones cinematográficas, sin copiar música, logotipos, geometrías ni otros recursos de Universal. Se retiran por completo las placas y fondos claros de V1. Planeta ficticio procedural, sin pretensión cartográfica, con nubes, atmósfera, amanecer y giro. El logo oficial se proyecta en perspectiva y utiliza únicamente su silueta alfa, sin cambiar el archivo original. Metal plateado de la intro, no variante oficial de identidad. La animación se determina exclusivamente por frame/FPS.

## Timing y sonido
- Frames 0–39: horizonte y luz solar, atmósfera grave.
- Frames 40–119: giro y entrada del logotipo; crescendo.
- Frames 120–166: revelación frontal, reflejos y golpe sonoro de la prueba a 4.55 s.
- Frames 167–209: lectura final y cola de audio.
El MP4 de prueba incluye una composición sonora sintetizada localmente, original, sin muestras externas. La composición nativa aún no incluye ese audio; debe incorporarse como activo autorizado del proyecto después de revisión. No se usan servicios pagados ni se versionan renders.

## Implementación
- `OrbitalShader.ts`: superficie procedural, atmósfera, luz, perspectiva y profundidad de la silueta original mediante muestreo.
- `SignatureReveal.tsx`: ThreeCanvas, shaderMaterial, textura de marca local, uniforms por frame. Sin dependencias nuevas.
- `shot-plan.json`: un plano continuo.
- Composición existente: `NEPSignatureReveal`, duración actualizada a 210 frames. Las versiones anteriores se conservan en el historial de la rama.

## Evidencia y limitaciones
La prueba audiovisual independiente se renderizó en CPU a 1280 × 720, H.264/AAC estéreo, 30 fps, 210 frames, 7.0 s. Se revisaron fotogramas de apertura, giro y cierre. Decodificación completa sin errores; pico de muestras de audio -2.3 dBFS, sin evaluación auditiva completa. El render CPU comparte la coreografía y la dirección visual, pero utiliza otra implementación de ruido y composición; no demuestra igualdad píxel a píxel con el shader. El entorno de edición no ofrece WebGL ni dependencias de Remotion instaladas, por lo que compilación GLSL nativa, TypeScript, rendimiento y render de Studio quedan pendientes. No fusionar a main antes de esa validación.

## Revisión local
```bash
npm ci
npm run doctor
npm test
npm run typecheck
npm run film:plan -- src/brands/nayarit-en-punto/projects/signature-reveal/shot-plan.json
npm run compositions
npm run still -- NEPSignatureReveal out/nep-aurora-opening.png --frame=0 --gl=angle
npm run still -- NEPSignatureReveal out/nep-aurora-orbit.png --frame=85 --gl=angle
npm run still -- NEPSignatureReveal out/nep-aurora-final.png --frame=209 --gl=angle
npm run render:social -- NEPSignatureReveal out/nep-aurora.mp4 --gl=angle
npm run media:verify -- out/nep-aurora.mp4 horizontal
```
