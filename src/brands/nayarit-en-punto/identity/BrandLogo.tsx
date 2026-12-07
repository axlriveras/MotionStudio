import type {FC} from 'react';
import {Img, staticFile} from 'remotion';
import {nepTheme as P} from './theme';
import {clamp01} from './motion';

/** Render derivative of the owner-supplied official black transparent PNG. */
export const NEP_LOGO_PATH = 'brands/nayarit-en-punto/identity/logo-black.png';
export const NEP_LOGO_RATIO = 720 / 417;
type LogoProps = {x:number;y:number;width:number;opacity?:number};

/** Use only over a clear, light surface. Width preserves the cropped artwork ratio. */
export const LogoArtwork: FC<LogoProps> = ({x,y,width,opacity=1}) =>
  <foreignObject x={x} y={y} width={width} height={width/NEP_LOGO_RATIO} opacity={clamp01(opacity)}>
    <Img src={staticFile(NEP_LOGO_PATH)} alt="Nayarit en Punto" style={{width:'100%',height:'100%',objectFit:'contain',display:'block'}}/>
  </foreignObject>;

/** Light paper badge for dark scenes; no inversion or recoloring of the logo. */
export const LogoPaper: FC<LogoProps & {padding?:number}> = ({x,y,width,opacity=1,padding=10}) => {
  const inner=width-2*padding, height=inner/NEP_LOGO_RATIO+2*padding;
  return <g opacity={clamp01(opacity)}>
    <rect x={x+2} y={y+3} width={width} height={height} rx={2} fill="#080a0a" opacity=".32"/>
    <rect x={x} y={y} width={width} height={height} rx={2} fill={P.paper}/>
    <LogoArtwork x={x+padding} y={y+padding} width={inner}/>
  </g>;
};
