import type {ReactNode} from 'react';
import {noise3D} from '@remotion/noise';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Theme} from './schema';

export function progress(frame:number, start=0, frames=18) {
  return interpolate(frame,[start,start+Math.max(1,frames)],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(0.16,1,0.3,1),
  });
}
export function Reveal({children,delay=0,frames=18,distance=22}:{children:ReactNode;delay?:number;frames?:number;distance?:number}) {
  const frame=useCurrentFrame();
  const p=progress(frame,delay,frames);
  return <div style={{opacity:p,transform:'translateY('+((1-p)*distance)+'px)'}}>{children}</div>;
}
export function Texture({theme}:{theme:Theme}) {
  const frame=useCurrentFrame();
  const seed=Math.floor(frame/3);
  const dots=Array.from({length:180},(_,i)=>({x:random('x'+seed+':'+i)*240,y:random('y'+seed+':'+i)*240,r:0.2+random('r'+i)*1.3}));
  return <AbsoluteFill style={{pointerEvents:'none',overflow:'hidden'}}>
    {theme.grid&&<AbsoluteFill style={{opacity:0.13,backgroundImage:'linear-gradient('+theme.muted+' 1px, transparent 1px), linear-gradient(90deg, '+theme.muted+' 1px, transparent 1px)',backgroundSize:'56px 56px'}}/>}
    {theme.grain>0&&<svg width="100%" height="100%" viewBox="0 0 240 240" preserveAspectRatio="none" style={{position:'absolute',inset:0,opacity:theme.grain*0.3}}>
      {dots.map((dot,i)=><circle key={i} cx={dot.x} cy={dot.y} r={dot.r} fill={i%2===0?theme.foreground:theme.background}/>)}
    </svg>}
    {theme.vignette>0&&<AbsoluteFill style={{background:'radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,'+theme.vignette+') 100%)'}}/>}
  </AbsoluteFill>;
}
export function Particles({theme,count=30}:{theme:Theme;count?:number}) {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  return <svg width="100%" height="100%" viewBox="0 0 1000 650">
    {Array.from({length:Math.max(0,Math.min(count,150))},(_,i)=>{
      const x=random('px'+i)*1000+noise3D('particle',i*0.1,0,frame/fps*0.25)*22;
      const y=(random('py'+i)*650-frame/fps*(12+random('ps'+i)*40)+650000)%650;
      return <circle key={i} cx={x} cy={y} r={2+random('pr'+i)*3} fill={theme.secondary} opacity={0.15+random('po'+i)*0.5}/>;
    })}
  </svg>;
}
export function AnimatedPath({d,theme,delay=0,duration=28,fill='none',strokeWidth=5}:{d:string;theme:Theme;delay?:number;duration?:number;fill?:string;strokeWidth?:number}) {
  const frame=useCurrentFrame();
  const p=progress(frame,delay,duration);
  return <path d={d} pathLength={1} fill={fill} fillOpacity={p} stroke={theme.secondary} strokeWidth={strokeWidth}
    strokeDasharray={1} strokeDashoffset={1-p} strokeLinecap="round" strokeLinejoin="round"/>;
}
