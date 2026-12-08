# Nayarit en Punto — Signature Reveal

## Dirección — Black Glass V2
Intro editorial de cinco segundos (1920 × 1080, 30 fps, 150 frames). Se retira la placa de marfil de V1 por corrección del propietario. Fondo negro de estudio con halo grafito, logo en metal satinado, relieve por capas 2.5D y barrido especular recortado exclusivamente a la forma del emblema. Sin partículas, recuadros, eslogan, música ni servicios externos.

La máscara alfa procede del PNG oficial y conserva su silueta y proporciones. La plata es un tratamiento de iluminación/material exclusivo de la intro oscura propuesta y aceptada en conversación, no una variante oficial del archivo corporativo. El PNG original y los componentes compartidos permanecen intactos. Ancho final 720 px, igual al derivado disponible; el macro inicial puede mostrar la limitación de resolución del derivado. El plan documenta el recurso de identidad compartido por separado porque film-plan comprueba solamente assets dentro del proyecto.

## Tiempo
- Frames 0–26: macro en penumbra.
- Frames 27–82: reflejo de luz y retirada de cámara.
- Frames 83–103: estabilización frontal.
- Frames 104–149: firma fija para lectura.

## Evidencia de V2
Previsualización independiente Chromium/FFmpeg a 1280 × 720, H.264, 30 fps, 150 frames y 5 s, sin audio. Revisados fotogramas intermedio y final; no hay placa blanca. No es render nativo de Remotion. Su render a 1080p y TypeScript siguen pendientes de comprobación en un entorno con dependencias instaladas. No guardar el MP4 en Git.

## Revisión
Composición: NEPSignatureReveal. Abrir con npm run dev. Validación local pendiente; el entorno de edición remoto no dispone de las dependencias instaladas ni acceso al navegador de Remotion. No se alteraron versiones, CI o proveedores. No fusionar antes de comprobar el resultado.

```bash
npm ci
npm run doctor
npm test
npm run typecheck
npm run film:plan -- src/brands/nayarit-en-punto/projects/signature-reveal/shot-plan.json
npm run compositions
npm run still -- NEPSignatureReveal out/nep-signature-early.png --frame=16
npm run still -- NEPSignatureReveal out/nep-signature-mid.png --frame=64
npm run still -- NEPSignatureReveal out/nep-signature-end.png --frame=149
npm run render:social -- NEPSignatureReveal out/nep-signature.mp4
npm run media:verify -- out/nep-signature.mp4 horizontal
```

Inspeccionar los tres fotogramas, verificar contraste y legibilidad, reproducir los cinco segundos y valorar ritmo. No versionar renders. El tratamiento metálico no sustituye la identidad oficial. No se ha autorizado una nueva API pagada.
