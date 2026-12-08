import type {FC} from 'react';
import {useMemo,useLayoutEffect} from 'react';
import {AbsoluteFill,Audio,getStaticFiles,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import plan from './v9-home-plan.json';
type V=[number,number,number];
const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const seeded=(n:number)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
const lerp=(a:V,b:V,t:number):V=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

function useSurfaceMaterials(){
 return useMemo(()=>{
  const make=(kind:'plaster'|'wood'|'cloth'|'ceramic'|'metal'|'bread',seed:number)=>{
   const n=512,c=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=h.width=h.height=n;
   const a=c.getContext('2d')!,b=h.getContext('2d')!,r=seeded(seed),im=a.createImageData(n,n),hm=b.createImageData(n,n);
   const base={plaster:[123,125,115],wood:[102,77,51],cloth:[123,118,99],ceramic:[183,181,163],metal:[78,82,78],bread:[144,101,55]}[kind];
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,grain=kind==='wood'?Math.sin(y*.10+2*Math.sin(x*.025))*.8:kind==='cloth'?(.3*Math.sin(x*Math.PI*.5)+.3*Math.cos(y*Math.PI*.5)):Math.sin(x*.031+y*.020)*Math.sin(y*.052-x*.015);
    const n1=grain*19+(r()-.5)*(kind==='bread'?77:35);
    im.data.set([THREE.MathUtils.clamp(base[0]+n1,0,255),THREE.MathUtils.clamp(base[1]+n1,0,255),THREE.MathUtils.clamp(base[2]+n1,0,255),255],i);
    const v=128+grain*32+(r()-.5)*38;hm.data.set([v,v,v,255],i);
   }
   a.putImageData(im,0,0);b.putImageData(hm,0,0);
   for(let k=0;k<(kind==='wood'?2000:500);k++){
    const x=r()*n,y=r()*n;a.strokeStyle=k%4?'rgba(20,18,14,.16)':'rgba(237,215,175,.12)';a.lineWidth=.4+r()*1.6;a.beginPath();a.moveTo(x,y);
    if(kind==='wood')a.bezierCurveTo(x+70,y+2,x+180,y-3,x+290,y+1);
    else {a.lineTo(x+r()*17,y+r()*14);a.lineTo(x+r()*22,y-r()*14);}
    a.stroke();
   }
   if(kind==='plaster')for(let k=0;k<70;k++){const x=r()*n,y=r()*n,rad=6+r()*36,g=a.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(33,36,28,.18)');g.addColorStop(1,'rgba(33,36,28,0)');a.fillStyle=g;a.fillRect(x-rad,y-rad,2*rad,2*rad);}
   const t=new THREE.CanvasTexture(c),bt=new THREE.CanvasTexture(h);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=bt.wrapS=bt.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
   return {t,bt};
  };
  const plaster=make('plaster',31),wood=make('wood',42),cloth=make('cloth',55),ceramic=make('ceramic',62),metal=make('metal',88),bread=make('bread',101);
  const mat=(maps:ReturnType<typeof make>,roughness:number,bumpScale:number,color='#ffffff',metalness=0)=>new THREE.MeshStandardMaterial({map:maps.t,bumpMap:maps.bt,bumpScale,roughness,color,metalness});
  const floor=wood.t.clone(),floorH=wood.bt.clone();floor.repeat.set(3,5);floorH.repeat.set(3,5);floor.needsUpdate=true;floorH.needsUpdate=true;
  return {plaster:mat(plaster,.96,.09,'#e0e0d4'),wood:mat(wood,.90,.035,'#c8bba3'),darkWood:mat(wood,.96,.045,'#918475'),floor:new THREE.MeshStandardMaterial({map:floor,bumpMap:floorH,bumpScale:.04,roughness:.91,color:'#b2aaa0'}),cloth:mat(cloth,.98,.025),ceramic:mat(ceramic,.56,.012),metal:mat(metal,.66,.012,'#b1b5ad',.36),bread:mat(bread,.97,.025),glass:new THREE.MeshStandardMaterial({color:'#c8d9d7',roughness:.3,metalness:.05,transparent:true,opacity:.15,depthWrite:false})};
 },[]);
}
type Mats=ReturnType<typeof useSurfaceMaterials>;
function Box({p=[0,0,0],size,m,rot=[0,0,0],shadow=true}:{p?:V;size:V;m:THREE.Material;rot?:V;shadow?:boolean}){
 return <mesh position={p} rotation={rot} material={m} castShadow={shadow} receiveShadow><boxGeometry args={size}/></mesh>;
}
function Room({m}:{m:Mats}){
 // Left wall is constructed around a real opening, not a luminous rectangle.
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} material={m.floor} receiveShadow position={[0,0,0]}><planeGeometry args={[7.2,8.8]}/></mesh>
  {Array.from({length:15},(_,i)=><Box key={i} p={[-3.36+i*.48,.012,0]} size={[.012,.014,8.6]} m={m.darkWood} shadow={false}/>)}
  <Box p={[0,1.65,-4.2]} size={[7,.18+3.12,.19]} m={m.plaster}/>
  <Box p={[3.50,1.65,0]} size={[.18,3.30,8.4]} m={m.plaster}/>
  <Box p={[-3.50,.61,0]} size={[.18,1.22,8.4]} m={m.plaster}/>
  <Box p={[-3.50,3.02,0]} size={[.18,.56,8.4]} m={m.plaster}/>
  <Box p={[-3.50,1.97,-3.46]} size={[.18,1.50,1.48]} m={m.plaster}/>
  <Box p={[-3.50,1.97,1.37]} size={[.18,1.50,5.66]} m={m.plaster}/>
  <Box p={[0,3.33,0]} size={[7.2,.16,8.6]} m={m.darkWood}/>
  {[-3.35,3.35].map(x=><Box key={x} p={[x,.12,0]} size={[.13,.23,8.3]} m={m.darkWood}/>)}
  <Box p={[0,.12,-4.05]} size={[6.7,.23,.14]} m={m.darkWood}/>
  {[-3.0,-1.5,0,1.5,3].map(x=><Box key={x} p={[x,3.08,0]} size={[.18,.25,8.4]} m={m.wood}/>)}
  <group position={[-3.37,1.97,-2.02]}>
   {[-.69,.69].map(z=><Box key={z} p={[0,0,z]} size={[.19,1.56,.10]} m={m.darkWood}/>)}
   {[-.73,0,.73].map(y=><Box key={y} p={[0,y,0]} size={[.19,.075,1.38]} m={m.darkWood}/>)}
   <Box p={[0,0,0]} size={[.18,1.47,.065]} m={m.darkWood}/>
   <Box p={[.09,-.76,0]} size={[.45,.10,1.64]} m={m.wood}/>
   <mesh rotation={[0,Math.PI/2,0]} material={m.glass}><planeGeometry args={[1.32,1.41]}/></mesh>
  </group>
  <group position={[1.85,0,-3.98]}>
   <Box p={[0,1.02,0]} size={[1.20,2.04,.13]} m={m.darkWood}/>
   {Array.from({length:6},(_,i)=><Box key={i} p={[-.47+i*.19,1.02,.078]} size={[.012,1.96,.017]} m={m.wood} shadow={false}/>)}
   <mesh position={[.43,.98,.15]} material={m.metal} castShadow><sphereGeometry args={[.047,12,8]}/></mesh>
  </group>
  <group position={[-2.57,0,-3.24]}>
   <Box p={[0,.68,0]} size={[.73,1.13,.68]} m={m.metal}/>
   <Box p={[0,1.28,0]} size={[.82,.09,.76]} m={m.metal}/>
   <Box p={[0,.75,.35]} size={[.53,.59,.08]} m={m.darkWood}/>
   <mesh position={[0,2.13,-.14]} material={m.metal}><cylinderGeometry args={[.10,.10,1.66,14]}/></mesh>
  </group>
  <group position={[2.7,0,-2.6]}>
   <Box p={[0,.90,0]} size={[.79,1.61,1.58]} m={m.darkWood}/>
   <Box p={[0,1.74,0]} size={[.87,.09,1.68]} m={m.wood}/>
   {[.48,1.04,1.45].map(y=><Box key={y} p={[-.41,y,0]} size={[.025,.022,1.53]} m={m.wood}/>)}
  </group>
 </group>;
}
function Plate({m}:{m:Mats}){
 const geom=useMemo(()=>{
  const points=[new THREE.Vector2(0,.042),new THREE.Vector2(.18,.042),new THREE.Vector2(.26,.055),new THREE.Vector2(.34,.085),new THREE.Vector2(.385,.123),new THREE.Vector2(.409,.13),new THREE.Vector2(.415,.105),new THREE.Vector2(.39,.071),new THREE.Vector2(.29,.019),new THREE.Vector2(.16,.013),new THREE.Vector2(0,.013)];
  const g=new THREE.LatheGeometry(points,72),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z);if(r>.38)p.setY(i,p.getY(i)+.004*Math.sin(a*13)+.002*Math.sin(a*27));}p.needsUpdate=true;g.computeVertexNormals();return g;
 },[]);
 const crumbs=useMemo(()=>{const r=seeded(719);return Array.from({length:19},(_,i)=>({x:(r()-.5)*.43,z:(r()-.5)*.41,s:.009+r()*.013,angle:r()*Math.PI}));},[]);
 const bread=useMemo(()=>{const g=new THREE.IcosahedronGeometry(1,2),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=1+.10*Math.sin(x*17+y*7+z*13);a.setXYZ(i,x*r,y*r,z*r);}g.computeVertexNormals();return g;},[]);
 return <group position={[.08,.925,-.78]}>
  <mesh geometry={geom} material={m.ceramic} castShadow receiveShadow/>
  <mesh geometry={bread} material={m.bread} position={[.12,.102,-.05]} scale={[.132,.049,.086]} rotation={[.2,.45,.12]} castShadow receiveShadow/>
  {crumbs.map((c,i)=><mesh key={i} geometry={bread} material={m.bread} position={[c.x,.052+c.s*.22,c.z]} scale={[c.s*1.1,c.s*.52,c.s*.70]} rotation={[0,c.angle,0]} castShadow/>)}
 </group>;
}
function Mug({m}:{m:Mats}){
 const geom=useMemo(()=>new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.09,0),new THREE.Vector2(.113,.018),new THREE.Vector2(.125,.23),new THREE.Vector2(.111,.23),new THREE.Vector2(.103,.026),new THREE.Vector2(0,.026)],32),[]);
 return <group position={[-.72,.925,-1.15]}><mesh geometry={geom} material={m.metal} castShadow receiveShadow/><mesh position={[-.126,.128,0]} material={m.metal} castShadow><torusGeometry args={[.078,.014,8,22]}/></mesh></group>;
}
function Table({m}:{m:Mats}){
 const cloth=useMemo(()=>{
  const g=new THREE.PlaneGeometry(.66,.71,25,26);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,.018+.026*Math.sin(x*36+z*12)*Math.sin(z*17)+.018*Math.cos(z*38));}g.computeVertexNormals();return g;
 },[]);
 return <group>
  {Array.from({length:5},(_,i)=><Box key={i} p={[-.76+i*.38,.86,-.8]} size={[.373,.13,1.30]} m={m.wood}/>)}
  {[-.78,.78].flatMap(x=>[-1.31,-.29].map(z=><Box key={x+','+z} p={[x,.40,z]} size={[.12,.81,.12]} m={m.darkWood}/>))}
  {[-.78,.78].map(x=><Box key={x} p={[x,.70,-.8]} size={[.09,.14,1.12]} m={m.darkWood}/>)}
  <Box p={[0,.70,-1.31]} size={[1.56,.14,.09]} m={m.darkWood}/>
  <Plate m={m}/><Mug m={m}/>
  <mesh geometry={cloth} material={m.cloth} position={[-.54,.938,-.48]} rotation={[0,.19,0]} receiveShadow castShadow/>
  <group position={[1.43,0,-.9]} rotation={[0,-.12,0]}>
   <Box p={[0,.46,0]} size={[.55,.09,.54]} m={m.darkWood}/>
   {[-.22,.22].flatMap(x=>[-.22,.22].map(z=><Box key={x+','+z} p={[x,.23,z]} size={[.07,.47,.07]} m={m.darkWood}/>))}
   {[-.22,.22].map(z=><Box key={z} p={[.24,.80,z]} size={[.07,.75,.07]} m={m.darkWood}/>)}
   <Box p={[.24,1.12,0]} size={[.07,.13,.55]} m={m.wood}/>
  </group>
 </group>;
}
function powerAt(frame:number){
 if(frame<205)return .70;
 // One narrative dip, recovery, and a shorter dip; no rapid strobe.
 const t=frame-205;return .70-.61*(smooth((t-15)/11)-smooth((t-55)/16))-.36*(smooth((t-82)/8)-smooth((t-99)/7));
}
function Bulb({f,m}:{f:number;m:Mats}){
 const v=powerAt(f);
 return <group position={[.05,2.54,-1.75]}>
  <mesh position={[0,.34,0]} material={m.darkWood}><cylinderGeometry args={[.018,.018,.68,8]}/></mesh>
  <mesh position={[0,.02,0]} material={m.metal}><cylinderGeometry args={[.072,.072,.095,16]}/></mesh>
  <mesh position={[0,-.12,0]} scale={[1,.85,1]}><sphereGeometry args={[.103,24,16]}/><meshStandardMaterial color="#d0a26d" emissive="#ffc27e" emissiveIntensity={v*3.5} roughness={.38}/></mesh>
  <pointLight position={[0,-.16,0]} color="#ffca8d" intensity={v*11} distance={5.5} decay={2}/>
 </group>;
}
function Air({f}:{f:number}){
 const points=useMemo(()=>{const r=seeded(111);return Array.from({length:64},()=>({x:-3.0+r()*3.0,y:.6+r()*1.9,z:-2.9+r()*1.6,p:r()*6.28}));},[]);
 return <group>{points.map((p,i)=><mesh key={i} position={[p.x+.06*Math.sin(p.p+f*.012),p.y+.045*Math.cos(p.p+f*.019),p.z+.04*Math.sin(f*.009+p.p)]}><sphereGeometry args={[.009,5,4]}/><meshBasicMaterial color="#e1e0c3" transparent opacity={.15} depthWrite={false}/></mesh>)}</group>;
}
function cameraAt(f:number):{p:V;t:V;fov:number}{
 if(f<128){const t=smooth(f/127);return {p:lerp([2.48,1.84,3.4],[1.78,1.70,2.34],t),t:lerp([-.7,1.42,-1.5],[-.6,1.25,-1.35],t),fov:57};}
 if(f<205){const t=smooth((f-128)/76);return {p:lerp([1.32,1.83,1.45],[1.13,1.72,1.15],t),t:lerp([-.02,.98,-.80],[.02,1.00,-.80],t),fov:51};}
 const t=smooth((f-205)/103);return {p:lerp([1.62,1.69,1.20],[1.34,1.82,.55],t),t:lerp([-.12,2.25,-1.75],[-.04,2.46,-1.75],t),fov:51};
}
function Camera({f}:{f:number}){
 const cam=useThree(s=>s.camera) as THREE.PerspectiveCamera;useLayoutEffect(()=>{const v=cameraAt(f);cam.position.set(v.p[0]+.009*Math.sin(f*.075),v.p[1]+.006*Math.sin(f*.091),v.p[2]);cam.fov=v.fov;cam.lookAt(...v.t);cam.updateProjectionMatrix();cam.updateMatrixWorld();},[cam,f]);return null;
}
function World({f}:{f:number}){
 const m=useSurfaceMaterials();
 return <>
  <color attach="background" args={['#8a9896']}/><Camera f={f}/>
  <ambientLight color="#bdc6c2" intensity={.56}/>
  <hemisphereLight args={['#b9d2db','#665746',.66]}/>
  <spotLight position={[-3.91,2.28,-2.02]} target-position={[.55,.72,-.30]} color="#c5dfed" intensity={69} angle={.54} penumbra={.78} distance={11} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0004}/>
  <directionalLight position={[2.6,2.1,3.2]} color="#d1c3aa" intensity={.44}/>
  <Room m={m}/><Table m={m}/><Bulb f={f} m={m}/><Air f={f}/>
 </>;
}
export const homeDuration=plan.duration;
export const PanemV9Home:FC<{voice?:boolean;sound?:boolean}>=({voice=true,sound=true})=>{
 const f=useCurrentFrame(),{width,height}=useVideoConfig(),scale=width/720,c=cameraAt(f),files=new Set(getStaticFiles().map(x=>x.name)),cue=plan.cues.find(c=>c.from<=f&&f<c.to),label=smooth(f/10)*(1-smooth((f-57)/16));
 return <AbsoluteFill style={{background:'#151a18',overflow:'hidden'}}>
  <ThreeCanvas width={width} height={height} shadows camera={{position:c.p,fov:c.fov,near:.025,far:30}} gl={{antialias:true}}><World f={f}/></ThreeCanvas>
  <AbsoluteFill style={{pointerEvents:'none',background:'radial-gradient(ellipse at 49% 45%,transparent 40%,#0c131453 100%),linear-gradient(180deg,#10171748,transparent 24%,transparent 76%,#101411b6)'}}/>
  <svg width="100%" height="100%" viewBox="0 0 720 1280" preserveAspectRatio="none" style={{position:'absolute',inset:0,pointerEvents:'none'}}><defs><filter id="home-grain"><feTurbulence type="fractalNoise" baseFrequency=".81" numOctaves="2" seed={5+Math.floor(f/2)%17}/></filter></defs><rect width="720" height="1280" filter="url(#home-grain)" opacity=".032" style={{mixBlendMode:'soft-light'}}/></svg>
  <div style={{position:'absolute',width:720,height:1280,transform:'scale('+scale+')',transformOrigin:'top left',pointerEvents:'none',fontFamily:'Arial,sans-serif',color:'#ece4d2'}}>
   <div style={{position:'absolute',left:46,top:64,fontSize:18,letterSpacing:2.8,color:'#d1b992',opacity:label,textShadow:'0 2px 12px #000'}}>DISTRITO 12</div>
   <div style={{position:'absolute',left:43,top:98,width:620,fontSize:58,fontWeight:800,letterSpacing:-1.2,opacity:label,textShadow:'0 3px 14px #000'}}>Una vida de escasez</div>
   {cue&&<div style={{position:'absolute',left:44,right:44,top:1124,height:104,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontSize:28,fontWeight:600,lineHeight:1.16,textShadow:'0 3px 6px #000,0 0 12px #000'}}>{cue.text}</div>}
   <div style={{position:'absolute',left:46,bottom:24,fontSize:14,letterSpacing:.8,color:'#ddd5c5',textShadow:'0 2px 6px #000'}}>RECREACIÓN 3D CONCEPTUAL</div>
  </div>
  {voice&&files.has(root+plan.audio)&&<Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>}
  {sound&&files.has(root+'audio/v9-home-ambience.wav')&&<Audio src={staticFile(root+'audio/v9-home-ambience.wav')} volume={.22}/>}
 </AbsoluteFill>;
};
