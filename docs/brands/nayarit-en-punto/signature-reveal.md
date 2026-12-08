# Nayarit en Punto — Signature Reveal

## Dirección
Intro editorial de cinco segundos (1920 × 1080, 30 fps, 150 frames). Fondo grafito, placa de marfil mate con canto oscuro, un movimiento de cámara 2.5D y una luz lateral controlada. La geometría es original y no simula material periodístico. Sin partículas, destellos, slogan, música ni servicios externos. Primer corte silencioso para aprobar el diseño; audio original opcional después de la aprobación.

El logotipo oficial negro se usa mediante LogoArtwork y se conserva su proporción y color. La superficie clara sustituye la propuesta inicial de logotipo blanco/plateado, no autorizada por la guía de identidad. Ancho final 690 px, inferior al derivado oficial de 720 px; el acercamiento inicial muestra el material en penumbra. El activo compartido está en public/brands/nayarit-en-punto/identity/logo-black.png y sus derechos se documentan en motion-brand.md. No se copia ni modifica el activo. El plan declara el recurso reutilizable por separado porque film-plan comprueba únicamente assets dentro de la carpeta de proyecto.

## Tiempo
- Frames 0–26: arranque macro con placa oscura y borde de luz.
- Frames 27–86: barrido, retirada de cámara, exposición progresiva.
- Frames 87–107: estabilización frontal.
- Frames 108–149: firma fija para lectura.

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

Inspeccionar los tres fotogramas, verificar contraste y legibilidad, reproducir los cinco segundos y valorar ritmo. No versionar renders. No se ha autorizado una variante de color ni una nueva API pagada.
