import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type CameraMove = 'static' | 'push' | 'pull' | 'pan-left' | 'pan-right';
export type CinematicLayer = {src:string; depth:number; opacity?:number; fit?:'contain'|'cover'};

function clamp(v:number,min:number,max:number){return Math.min(max,Math.max(min,v));}
export function cameraPose(progress:number,move:CameraMove,intensity=1){
  const t=clamp(progress,0,1),a=clamp(intensity,0,1);
  switch(move){
    case 'push':return {scale:1+t*.12*a,x:0};
    case 'pull':return {scale:1+(1-t)*.12*a,x:0};
    case 'pan-left':return {scale:1+.16*a,x:(.5-t)*.08*a};
    case 'pan-right':return {scale:1+.16*a,x:(t-.5)*.08*a};
    default:return {scale:1,x:0};
  }
}
export function CinematicShot({layers,move='static',intensity=1,frames,children,style}:{layers:readonly CinematicLayer[];move?:CameraMove;intensity?:number;frames?:number;children?:ReactNode;style?:CSSProperties}){
  const frame=useCurrentFrame(),{durationInFrames,width}=useVideoConfig();
  const t=interpolate(frame,[0,Math.max(1,(frames??durationInFrames)-1)],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.sin)});
  const pose=cameraPose(t,move,intensity);
  return <AbsoluteFill style={{background:'#101010',overflow:'hidden',...style}}>
    {layers.map((layer,index)=>{
      const depth=clamp(layer.depth,0,1);
      const scale=1+(pose.scale-1)*(0.45+depth*.55);
      const x=pose.x*width*(0.45+depth*.55);
      return <AbsoluteFill key={index} style={{opacity:clamp(layer.opacity??1,0,1),transform:`translateX(${x}px) scale(${scale})`}}>
        <Img src={layer.src} style={{width:'100%',height:'100%',objectFit:layer.fit??'cover'}}/>
      </AbsoluteFill>;
    })}
    {children}
  </AbsoluteFill>;
}
export function CinematicGrade({vignette=0,contrast=1,saturation=1,warmth=0,children}:{vignette?:number;contrast?:number;saturation?:number;warmth?:number;children:ReactNode}){
  return <AbsoluteFill style={{overflow:'hidden'}}>
    <AbsoluteFill style={{filter:`contrast(${clamp(contrast,.5,1.5)}) saturate(${clamp(saturation,0,2)}) sepia(${clamp(warmth,0,.35)})`}}>{children}</AbsoluteFill>
    {vignette>0&&<AbsoluteFill style={{pointerEvents:'none',background:`radial-gradient(ellipse,transparent 40%,rgba(0,0,0,${clamp(vignette,0,.75)}) 100%)`}}/>}
  </AbsoluteFill>;
}
export function Letterbox({fraction=.08,color='#000000'}:{fraction?:number;color?:string}){
  const size=`${clamp(fraction,0,.2)*100}%`;
  return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{position:'absolute',top:0,left:0,right:0,height:size,background:color}}/><div style={{position:'absolute',bottom:0,left:0,right:0,height:size,background:color}}/></AbsoluteFill>;
}
