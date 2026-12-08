import type {ReactNode} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {interpolate,useCurrentFrame,useVideoConfig} from 'remotion';

type Vector3=[number,number,number];

/** Canvas sincronizado con Remotion; renderizar con Chromium GL angle. */
export function ThreeStage({children,cameraPosition=[0,0,6],fov=42,ambient=.55,keyLight=2,transparent=false,shadows=false}:{children:ReactNode;cameraPosition?:Vector3;fov?:number;ambient?:number;keyLight?:number;transparent?:boolean;shadows?:boolean}){
  const {width,height}=useVideoConfig();
  return <ThreeCanvas width={width} height={height} camera={{position:cameraPosition,fov}} shadows={shadows} gl={{alpha:transparent,antialias:true}} style={{background:transparent?'transparent':'#101010'}}>
    <ambientLight intensity={ambient}/>
    <directionalLight position={[3,5,4]} intensity={keyLight}/>
    {children}
  </ThreeCanvas>;
}

/** Giro de un producto/escenario basado en frames, sin reloj ni mutaciones de useFrame. */
export function Turntable({children,start=0,frames,from=0,to=Math.PI*2,position=[0,0,0]}:{children:ReactNode;start?:number;frames:number;from?:number;to?:number;position?:Vector3}){
  const frame=useCurrentFrame();
  const angle=interpolate(frame,[start,start+Math.max(1,frames-1)],[from,to],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <group position={position} rotation={[0,angle,0]}>{children}</group>;
}
