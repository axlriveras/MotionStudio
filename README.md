# Remotion — Estudio de video 🎬

Proyecto base para crear, previsualizar y exportar videos programáticos con **Remotion + React + TypeScript**. Incluye composiciones editables, formatos para redes sociales, soporte para video/audio propio y renderizado manual desde GitHub Actions.

## Requisitos

- **Node.js 22** (hay un archivo `.nvmrc`).
- **npm**.
- macOS, Windows o Linux compatible con [Remotion](https://www.remotion.dev/docs).
- Para imágenes, música y clips reales: tener derecho a utilizarlos.

> GitHub guarda el **código**. Remotion Studio se ejecuta en tu computadora o entorno de desarrollo; **no es un editor de video alojado automáticamente en GitHub**.

## Empezar

```bash
git clone https://github.com/axlriveras/Remotion.git
cd Remotion
npm install
npm run dev
```

Se abrirá **Remotion Studio** (generalmente en `http://localhost:3000`) para editar propiedades, inspeccionar la línea de tiempo y previsualizar las composiciones.

## Composiciones iniciales

| ID | Formato | Duración | Uso |
| --- | --- | --- | --- |
| `IntroHorizontal` | 1920 × 1080 · 30 fps | 6 s | Apertura para YouTube y video horizontal |
| `IntroVertical` | 1080 × 1920 · 30 fps | 6 s | Apertura para reels e historias |
| `PromoVertical` | 1080 × 1920 · 30 fps | 15 s | Promoción de tres escenas |
| `MediaVertical` | 1080 × 1920 · 30 fps | 10 s | Clip real con título y música opcional |
| `MediaHorizontal` | 1920 × 1080 · 30 fps | 10 s | Versión horizontal para footage |
| `PortadaCuadrada` | 1080 × 1080 | Imagen | Portada / miniatura estática |

Todas las composiciones tienen un **estado visual de ejemplo** y funcionan sin archivos multimedia externos. Los títulos, colores, llamados a la acción y rutas de medios se pueden editar desde las propiedades de Remotion Studio.

## Comandos

```bash
npm run dev                    # Abrir Remotion Studio
npm run compositions           # Listar composiciones
npm run typecheck              # Validación TypeScript
npm run render:horizontal      # MP4 1080p horizontal
npm run render:vertical        # MP4 vertical
npm run render:promo           # MP4 promocional
npm run render:media           # MP4 con footage opcional
npm run render:cover           # PNG cuadrado
```

Los renders se guardan en `out/` (ignorado por Git).

### Personalizar desde JSON

```bash
npx remotion render src/index.ts IntroVertical out/mi-intro.mp4 --props=examples/intro.props.json
npx remotion render src/index.ts PromoVertical out/mi-promo.mp4 --props=examples/promo.props.json
npx remotion render src/index.ts MediaVertical out/mi-video.mp4 --props=examples/media.props.json
```

También puedes cambiar los **defaultProps** en `src/Root.tsx` o editarlos visualmente desde Studio.

## Usar video, audio e imágenes

- Coloca clips en `public/media/`, música y locuciones en `public/audio/`, imágenes en `public/images/`.
- En `MediaVertical` o `MediaHorizontal`, establece `videoSrc` como `"media/mi-clip.mp4"` y `musicSrc` como `"audio/mi-musica.mp3"`. Si dejas las rutas vacías, se ve una composición gráfica de respaldo.
- También se aceptan URLs HTTPS, siempre que el servidor permita acceder al archivo y la licencia de uso sea adecuada.
- `muteVideo` permite silenciar el audio original para dar prioridad a la música.
- Para medios grandes, considera **Git LFS** o almacenamiento externo y evita subir videos finales al historial Git.

No hay reconocimiento de voz ni subtitulado automático instalado por defecto; el campo `caption` sirve como texto superpuesto editable.

## Renderizar directamente desde GitHub

1. Ve a la pestaña **Actions** del repositorio.
2. Selecciona el workflow **Render video**.
3. Pulsa **Run workflow**, elige una composición y, si quieres, pega un objeto JSON de propiedades.
4. Descarga el MP4 de la sección **Artifacts** cuando termine.

Este proceso **se ejecuta sólo de forma manual** y puede consumir minutos de GitHub Actions, según tu plan. El workflow **CI** valida TypeScript cuando haces `push` o abres un pull request.

## Estructura

```text
src/
  index.ts                 # Punto de entrada de Remotion
  Root.tsx                 # Registro y formatos
  theme.ts                 # Tokens de estilo compartidos
  components/
    DecorativeBackground.tsx
    KineticText.tsx
  videos/
    BrandIntro.tsx
    SocialPromo.tsx
    MediaVideo.tsx
    SquareCover.tsx
public/
  media/                   # Clips
  audio/                   # Música/locuciones
  images/                  # Fotografías/logotipos
examples/                  # Props JSON reutilizables
.github/workflows/
  ci.yml                   # Control de tipos
  render.yml               # Render remoto bajo demanda
AGENTS.md                  # Convenciones para agentes de IA
```

## Cómo crear otro video

1. Crea un componente React en `src/videos/`.
2. Usa `useCurrentFrame()`, `useVideoConfig()`, `spring()` e `interpolate()` para animar de forma determinista.
3. Registra un `<Composition />` (o `<Still />`) en `src/Root.tsx` con ID, dimensiones, FPS, duración y `defaultProps`.
4. Abre Studio, revisa el encuadre y exporta el archivo.

Referencia: [Documentación oficial](https://www.remotion.dev/docs) · [Licencia de Remotion](https://www.remotion.dev/license).

**Importante:** Remotion tiene condiciones de licencia específicas para ciertos usos organizacionales o comerciales. Revísalas antes de desplegar un servicio de renderizado.

## Estado de la configuración

Los paquetes de Remotion están fijados a la misma versión exacta para evitar incompatibilidades. Al ejecutar `npm install` por primera vez se generará `package-lock.json`; recomendamos incluirlo en el siguiente commit. El repositorio no contiene credenciales ni archivos multimedia de terceros.
