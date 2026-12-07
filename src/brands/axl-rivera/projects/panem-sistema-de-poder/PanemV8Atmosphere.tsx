import {useMemo,useLayoutEffect} from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

const seeded=(seed:number)=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
export function useMaterialTextures(){
 return useMemo(()=>{
  const size=1024,c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d')!,rand=seeded(912);
  const grad=ctx.createLinearGradient(0,0,size,0);grad.addColorStop(0,'#342a22');grad.addColorStop(.48,'#5b4835');grad.addColorStop(1,'#2c2820');ctx.fillStyle=grad;ctx.fillRect(0,0,size,size);
  for(let i=0;i<4400;i++){
   const y=rand()*size,x=rand()*size,l=60+rand()*780;ctx.strokeStyle=i%3?'rgba(18,15,12,.22)':'rgba(180,143,99,.13)';ctx.lineWidth=.3+rand()*1.8;
   ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+l*.3,y+rand()*3,x+l*.7,y-rand()*5,x+l,y+rand()*2);ctx.stroke();
  }
  for(let y=220;y<size;y+=244){ctx.fillStyle='#211c16';ctx.fillRect(0,y,size,3);ctx.fillStyle='rgba(192,158,111,.15)';ctx.fillRect(0,y+3,size,2);}
  for(let i=0;i<36000;i++){ctx.fillStyle=i%2?'rgba(13,10,8,.09)':'rgba(200,180,140,.08)';ctx.fillRect(rand()*size,rand()*size,1+rand()*2,1+rand()*2);}
  const wood=new THREE.CanvasTexture(c);wood.colorSpace=THREE.SRGBColorSpace;wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(4,4);wood.anisotropy=4;
  const bumpCanvas=document.createElement('canvas');bumpCanvas.width=bumpCanvas.height=size;const b=bumpCanvas.getContext('2d')!;b.fillStyle='#808080';b.fillRect(0,0,size,size);
  const r=seeded(831);for(let i=0;i<6000;i++){b.fillStyle=i%3?'#737373':'#919191';b.fillRect(r()*size,r()*size,10+r()*320,.5+r()*2);}
  const bump=new THREE.CanvasTexture(bumpCanvas);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(4,4);
  return {wood,bump};
 },[]);
}
export function CameraRig({position}:{position:[number,number,number]}){
 const camera=useThree(s=>s.camera);
 useLayoutEffect(()=>{camera.position.set(...position);camera.lookAt(0,0,0);camera.updateProjectionMatrix();},[camera,...position]);
 return null;
}
export function DepthDust({frame}:{frame:number}){
 const particles=useMemo(()=>{const r=seeded(1957);return Array.from({length:72},()=>({x:(r()-.5)*6.5,y:.15+r()*2.4,z:(r()-.5)*6.5,s:.008+r()*.014,phase:r()*6.283}));},[]);
 return <group>{particles.map((q,i)=><mesh key={i} position={[q.x+.16*Math.sin(frame*.009+q.phase),q.y+.045*Math.sin(frame*.016+q.phase),q.z+.10*Math.cos(frame*.012+q.phase)]}><sphereGeometry args={[q.s,4,4]}/><meshBasicMaterial color="#e3cb96" transparent opacity={.10+.10*(.5+.5*Math.sin(q.phase+frame*.012))} depthWrite={false}/></mesh>)}</group>;
}
export function OpticalFinish({intensity=1}:{intensity?:number}){
 const f=useCurrentFrame();
 const dust=useMemo(()=>{const r=seeded(817);return Array.from({length:54},()=>({x:r()*100,y:r()*100,r:1+r()*3,opacity:.05+r()*.14,v:.04+r()*.12,phase:r()*Math.PI*2}));},[]);
 return <AbsoluteFill style={{pointerEvents:'none',overflow:'hidden'}}>
  <AbsoluteFill style={{background:'radial-gradient(ellipse at 53% 44%, transparent 36%, rgba(3,6,5,.54) 100%)',opacity:.85*intensity}}/>
  <AbsoluteFill style={{background:'linear-gradient(132deg,transparent 13%,rgba(240,207,147,.035) 30%,rgba(229,201,152,.09) 38%,transparent 58%)',opacity:intensity}}/>
  <svg width="100%" height="100%" viewBox="0 0 720 1280" preserveAspectRatio="none" style={{position:'absolute',inset:0,opacity:intensity}}>
   <defs><filter id="panem-fx-grain"><feTurbulence type="fractalNoise" baseFrequency=".74" numOctaves="2" seed={3+Math.floor(f/2)%13}/></filter><filter id="panem-fx-soft"><feGaussianBlur stdDeviation="1.7"/></filter></defs>
   <rect width="720" height="1280" filter="url(#panem-fx-grain)" opacity=".065" style={{mixBlendMode:'soft-light'}}/>
   {dust.map((q,i)=><circle key={i} cx={q.x*7.2+Math.sin(f*.013+q.phase)*19} cy={(q.y*12.8-f*q.v+1280)%1280} r={q.r} fill="#e6cba2" opacity={q.opacity} filter={i%3===0?'url(#panem-fx-soft)':undefined}/>)}
  </svg>
 </AbsoluteFill>;
}
