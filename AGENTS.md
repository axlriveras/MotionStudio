# Instrucciones para agentes que trabajen en este repositorio

Este repositorio es un **estudio de video con Remotion**, no una página web ni un servicio desplegado automáticamente. Se crean composiciones React previsualizables, editables y renderizables.

## Convenciones

- Usa TypeScript, React y Remotion 4.
- Cada video debe vivir en src/videos/; los componentes reutilizables, en src/components/.
- Registra las composiciones en src/Root.tsx. Cada registro debe tener un ID literal y defaultProps editables directamente en JSX.
- Todo movimiento debe depender de useCurrentFrame(), useVideoConfig(), spring() o interpolate(). No uses animaciones CSS, timers ni valores aleatorios para animar.
- Usa Video y Audio desde @remotion/media. Para archivos locales, utiliza staticFile().
- Coloca recursos originales en public/. No inventes ni alteres logotipos o identidad visual sin autorización.
- Prioriza legibilidad, márgenes seguros y contraste para formato horizontal 16:9 y vertical 9:16.
- Conserva las versiones de remotion y todos los paquetes @remotion/* exactamente alineadas.
- No subas credenciales, contenido confidencial ni videos finales al historial de Git.
- No afirmes que un render ha sido probado sin verificarlo.
- Respeta licencias de Remotion y de imágenes, música y tipografías.

## Verificación

1. Instala las dependencias con npm install.
2. Comprueba tipos con npm run typecheck.
3. Lista composiciones con npm run compositions.
4. Abre Studio con npm run dev y verifica encuadre y línea de tiempo.
5. Renderiza MP4 si el usuario lo solicita expresamente o para una prueba acordada.

## Al añadir una composición

Crea un componente, define propiedades editables, registra dimensiones/FPS/duración en Root.tsx y documenta cualquier nueva dependencia. Mantén funcionando las composiciones anteriores.
