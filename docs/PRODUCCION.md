# Guía de producción

## Formatos

| Uso | Resolución | Relación |
| --- | --- | --- |
| Video horizontal / YouTube | 1920 × 1080 | 16:9 |
| Reels / Shorts / TikTok / historias | 1080 × 1920 | 9:16 |
| Portadas / miniaturas | 1080 × 1080 | 1:1 |

Las composiciones iniciales usan **30 fps**: 6 segundos = 180 frames, 10 segundos = 300 y 15 segundos = 450.

## Diseño

- Conserva márgenes seguros para texto; las plataformas superponen controles y descripciones.
- Utiliza contraste adecuado y no modifiques identidades visuales sin autorización.
- Si cambias la duración, revisa durationInFrames, las secuencias y las animaciones de salida.
- Asegúrate de que todas las animaciones dependan de frames y sean reproducibles.

## Recursos

- Video: public/media/
- Música y locución: public/audio/
- Imágenes y logotipos: public/images/
- Confirma licencias y disponibilidad de URLs externas.
- El campo caption de la plantilla de video es texto fijo, no subtítulos automáticos sincronizados.

## Entrega

Usa H.264 MP4 para un flujo de publicación general. Si necesitas ProRes, canal alfa o secuencias PNG, consulta primero las opciones oficiales de exportación de Remotion.

Revisa el video completo, ortografía, niveles de audio, sincronización, márgenes y derechos de uso antes de publicar.
