# Nayarit en Punto — Motion branding / Tablero editorial v1.1

Dirección visual aprobada por el propietario a partir de «Las piezas se conectan», prueba vertical de 16 s. Esta implementación reconstruye el concepto en React/SVG, con contenido ilustrativo y sin sustituir la identidad corporativa oficial. **No es una noticia ni una publicación final.**

## Identidad

| Token | Valor | Uso |
| --- | --- | --- |
| Tinta | #171a1b | Tablero y texto |
| Papel | #f4f0e7 | Documentos, fichas, titulares |
| Marfil | #eae3d5 | Etiquetas sobre oscuro |
| Rojo | #bc382e | Hilos, conexiones y énfasis |
| Dorado | #d8b05d | Marcadores y etiquetas secundarias |

Tipografía de la prueba: Inter con fallback DejaVu Sans/Arial; etiquetas DejaVu Sans Mono. No se empaquetaron archivos tipográficos. Fijar fuentes con licencia y validar sus métricas antes de publicar. El logotipo oficial negro, recibido como PNG transparente de 5000 × 2686, se incorpora en v1.1. Usar la imagen de marca sin reescribir, deformar ni recolorear el emblema.

## Logotipo oficial (v1.1)

- Fuente: archivo «Nayarit en punto I Logo con texto(1).PNG» aportado por el propietario. SHA-256 del original: `c3962eedb441df5f9a64c3adad8b89c7270982cb748d4a7f7b85a68734900906`.
- Activo local de render: `public/brands/nayarit-en-punto/identity/logo-black.png`. Derivado de 720 × 417 px: recorte exclusivo de márgenes transparentes, reducción proporcional y optimización de transparencia a cuatro niveles, manteniendo ambos colores originales. No es el archivo maestro de 5000 px; usar el original para tamaños superiores cuando se incorpore. SHA-256 del derivado: `ed44c61ff15e9deffd50bcf3103e6f1f3bf437774d064fed7978a9c4eb5afe18`.
- `LogoArtwork` conserva la relación de aspecto sobre superficies claras. `LogoPaper` lo sitúa sobre papel marfil cuando el fondo es oscuro. Ambos cargan el PNG local mediante Remotion Img.
- El encabezado lleva una marca de agua fija; se desvanece durante la firma final animada, que muestra una placa mayor. En fichas editoriales propias puede aparecer como firma mediante `editorialLogo`; nunca añadirlo a documentos originales de terceros ni implicar que son emitidos por la marca.
- Mantener contraste, área de respeto y legibilidad. No cambiar colores corporativos ni crear una versión blanca sin aprobación. La prueba de referencia usa una versión negra sobre papel.

## Dirección de arte

- Tablero oscuro con retícula y textura de papel muy discretas; relieve mediante sombra y cinta.
- Una idea dominante por plano, movimiento de cámara suave entre focos y encuadre general de cierre. Evitar rebotes, glitch, fondos saturados y repetir imágenes.
- Fotografías, mapas y citas auténticos con fuente visible y derechos registrados. No inventar documentos, identidades, fechas, ubicaciones ni relaciones; un hilo rojo representa una relación explícitamente sustentada, no una acusación implícita.
- Variar densidad: noticias rápidas (ficha/titular); explicativos (2–4 piezas, zooms); investigación (cronología/documentos/mapas cuando aporten). No repetir la prueba literal como plantilla de todas las piezas.
- Subtítulos de locución sincronizados mediante el framework editorial, si corresponde. El pie animado de la prueba es texto editorial, no transcripción. Revisar zona segura según plataforma (especialmente barra inferior y controles a la derecha).
- Formato de referencia 1080×1920, 30 fps; canvas lógico 720×1280 escalable. Otros formatos exigen una nueva composición y encuadre.

## Biblioteca exclusiva de la marca

Código en `src/brands/nayarit-en-punto/identity/`:

- `theme.ts`: colores y familias tipográficas.
- `motion.ts`: revelados, cámara por keyframes, ritmo de titulares determinista en segundos.
- `BrandLogo.tsx`: LogoArtwork, LogoPaper y ruta local del logotipo.
- `ResearchBoard.tsx`: ResearchBoard, Paper, Tape, Pin, Thread, Stamp, Marker, Underline, CardHeader, PhotoCard, DocumentCard, TimelineCard, PinnedNote, MapCard, EditorialOverlay, EditorialCaption, ClosingSignature.
- `ResearchBoardPreview.tsx`: recreación visual de referencia, independiente de una noticia.
- `preview-entry.tsx`: Studio independiente, opt-in. No se registra en Root.tsx ni en proyectos de otras marcas.

En nuevas producciones importar las piezas necesarias y proporcionar datos, trazados, fotografías y cronología propios. Los textos SVG requieren ajuste manual de longitud y revisión visual; no hay ajuste automático ni detección de colisiones. PhotoCard requiere un recurso local autorizado y atribución. MapCard requiere geometría real documentada. No usar extractos de ejemplo como si fueran fuentes.

## Revisión visual desde GitHub

CI renderiza cinco fotogramas nativos de Remotion (frames 50, 140, 230, 330, 450), verifica sus dimensiones y conserva los PNG durante siete días como artefacto `nep-motion-review` en las ejecuciones de pull request. Abrir Checks / Actions, seleccionar una ejecución exitosa y descargar el artefacto. Comparar apertura, fichas, cronología, conexiones y cierre con la referencia aprobada, revisando legibilidad, encuadre y contraste. Los PNG no se versionan. Para conservarlos localmente, ejecutar `NEP_KEEP_REVIEW=1 node scripts/nep-brand-smoke.mjs`; se copian a `.cache/nep-review/`. Sin esa opción la prueba sigue siendo efímera. No confundir las comprobaciones automáticas con aprobación artística.

## Abrir la prueba

Desde la raíz del repositorio, con Node 22 y dependencias instaladas:

```bash
npx remotion studio src/brands/nayarit-en-punto/identity/preview-entry.tsx
npx remotion still src/brands/nayarit-en-punto/identity/preview-entry.tsx NEPResearchBoardPreview out/nep-preview.png --frame=140
npm test
npm run typecheck
node scripts/nep-brand-smoke.mjs
```

La prueba no contiene la pista sonora del MP4 externo, ni usa API de ElevenLabs, ni requiere nuevas dependencias. La voz y sonido se eligen por proyecto. El original fue aprobado visualmente tras render externo con Chromium/FFmpeg; esta reconstrucción React debe revisarse en Studio o fotogramas Remotion antes de afirmar paridad final. El smoke renderiza fotogramas representativos y comprueba archivos PNG, no calidad editorial. Ningún MP4 final se guarda en Git.

Para cada nueva producción NEP: aplicar esta guía, preparar storyboard y fuentes, crear composición de marca, usar voz autorizada, revisar en Studio y renderizar prueba real. Mantener intactas otras marcas, Panem, respaldos y el registro general hasta que se solicite una producción.
