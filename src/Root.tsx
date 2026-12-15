import type {FC} from 'react';

/**
 * Registro local del motor, deliberadamente vacío en main.
 * El Studio activo genera su propio registro temporal con las producciones
 * remotas production/<marca>/<proyecto> y sus entradas register.tsx.
 * No importar producciones en este archivo.
 */
export const RemotionRoot: FC = () => null;
