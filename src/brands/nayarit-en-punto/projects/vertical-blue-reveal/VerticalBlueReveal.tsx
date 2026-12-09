import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import type {FC} from 'react';
import {AbsoluteFill,staticFile,useCurrentFrame,useVideoConfig,delayRender,continueRender,cancelRender} from 'remotion';
import {NEP_LOGO_PATH} from '../../identity/BrandLogo';
import {prepareBlueLogo,drawBlueFrame} from './BlueScene';
import type {BlueLogo} from './BlueScene';

/** Deterministic canvas motion. The exact source is loaded before frame capture. */
export const VerticalBlueReveal:FC=()=>{
 const frame=useCurrentFrame();
 const {width,height}=useVideoConfig();
 const canvas=useRef<HTMLCanvasElement>(null);
 const [handle]=useState(()=>delayRender('Load official NEP logo'));
 const [logo,setLogo]=useState<BlueLogo|null>(null);
 const released=useRef(false);
 useEffect(()=>{
  let active=true;
  const image=new Image();
  image.src=staticFile(NEP_LOGO_PATH);
  image.decode().then(()=>{
   if(!active)return;
   if(image.naturalWidth!==720||image.naturalHeight!==417)throw new Error('Unexpected official NEP logo dimensions');
   setLogo(prepareBlueLogo(image));
  }).catch(error=>{if(active)cancelRender(error);});
  return ()=>{active=false;};
 },[]);
 useLayoutEffect(()=>{
  if(!logo||!canvas.current)return;
  const g=canvas.current.getContext('2d');
  if(!g){cancelRender(new Error('Canvas 2D unavailable'));return;}
  drawBlueFrame(g,logo,frame);
  if(!released.current){released.current=true;continueRender(handle);}
 },[logo,frame,handle,width,height]);
 return <AbsoluteFill style={{backgroundColor:'#020514'}}>
   <canvas ref={canvas} width={width} height={height} style={{width:'100%',height:'100%',display:'block'}} aria-label="Nayarit en Punto"/>
 </AbsoluteFill>;
};
