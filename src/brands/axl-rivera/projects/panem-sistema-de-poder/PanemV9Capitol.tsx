import type {FC} from 'react';
import {useMemo,useLayoutEffect} from 'react';
import {AbsoluteFill,Audio,getStaticFiles,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import plan from './v9-capitol-plan.json';

type V=[number,number,number];
const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const rng=(n:number)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
const smooth=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
const mix=(a:V,b:V,t:number):V=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

function usePalaceMaterials(){
 return useMemo(()=>{
  const n=512;
  const tex=(kind:'marble'|'cloth'|'ceramic'|'bread'|'fruit',seed:number)=>{
   const c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d')!,r=rng(seed),im=ctx.createImageData(n,n);
   const base={marble:[184,178,159],cloth:[100,35,40],ceramic:[226,219,195],bread:[154,104,52],fruit:[202,154,98]}[kind];
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4;
    const veins=Math.sin(x*.028+y*.012+3*Math.sin(y*.018)+.7*Math.sin(x*.083-y*.045)),line=Math.pow(Math.max(0,veins),19);
    const d=kind==='marble'?Math.sin(x*.012+y*.02)*5-line*15+(r()-.5)*11:kind==='cloth'?(Math.sin(x*Math.PI/2)+Math.sin(y*Math.PI/2))*4+(r()-.5)*13:kind==='bread'?(r()-.5)*74+Math.sin(x*.051+y*.072)*13:(r()-.5)*(kind==='fruit'?22:8);
    im.data.set([base[0]+d,base[1]+d,base[2]+d,255],i);
   }
   ctx.putImageData(im,0,0);
   if(kind==='bread')for(let k=0;k<2400;k++){ctx.fillStyle=k%3?'rgba(66,39,19,.18)':'rgba(248,215,146,.22)';ctx.fillRect(r()*n,r()*n,1+r()*4,1+r()*3);}
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
  };
  const marble=tex('marble',41),floor=marble.clone();floor.repeat.set(4,7);floor.needsUpdate=true;
  const cloth=tex('cloth',271),ceramic=tex('ceramic',18),bread=tex('bread',912),fruit=tex('fruit',87);
  const standard=(c:string,roughness:number,metalness=0,map?:THREE.Texture)=>new THREE.MeshStandardMaterial({color:c,roughness,metalness,map});
  return {stone:standard('#d6cdbb',.64,0,marble),floor:standard('#c6bca9',.57,.035,floor),dark:standard('#333b3b',.72),brass:standard('#d3ad66',.30,.66),runner:new THREE.MeshStandardMaterial({map:cloth,bumpMap:cloth,bumpScale:.008,roughness:.95}),plate:standard('#fff9e9',.30,0,ceramic),bread:new THREE.MeshStandardMaterial({map:bread,bumpMap:bread,bumpScale:.014,roughness:.91}),apple:standard('#a64c35',.67,0,fruit),pear:standard('#d1a64c',.58,0,fruit),grape:standard('#57414a',.62,0,fruit),green:new THREE.MeshStandardMaterial({color:'#52643c',map:fruit,bumpMap:fruit,bumpScale:.007,roughness:.96}),roast:new THREE.MeshStandardMaterial({color:'#9b6647',map:bread,bumpMap:bread,bumpScale:.031,roughness:.88}),glass:new THREE.MeshStandardMaterial({color:'#d8ded9',metalness:.08,roughness:.16,transparent:true,opacity:.39,depthWrite:false}),wine:standard('#681e27',.35),emitter:new THREE.MeshStandardMaterial({color:'#fff1ca',emissive:'#ffdb98',emissiveIntensity:1.55,roughness:.46})};
 },[]);
}
type M=ReturnType<typeof usePalaceMaterials>;
function Box({p,size,m,rot=[0,0,0]}:{p:V;size:V;m:THREE.Material;rot?:V}){return <mesh position={p} rotation={rot} material={m} castShadow receiveShadow><boxGeometry args={size}/></mesh>;}
function Cylinder({p,r,h,m,bottom=r}:{p:V;r:number;h:number;m:THREE.Material;bottom?:number}){return <mesh position={p} material={m} castShadow receiveShadow><cylinderGeometry args={[r,bottom,h,32]}/></mesh>;}
function Hall({m}:{m:M}){
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} material={m.floor} receiveShadow position={[0,0,-2]}><planeGeometry args={[11,17]}/></mesh>
  {Array.from({length:8},(_,i)=><Box key={i} p={[-4.8+i*1.37,.006,-2]} size={[.017,.008,16.8]} m={m.brass}/>)}
  <Box p={[0,2.8,-10]} size={[11,5.6,.18]} m={m.dark}/>
  <Box p={[0,5.58,-2]} size={[11,.20,16]} m={m.stone}/>
  {[-1,1].map(sign=><group key={sign}>
   <Box p={[sign*5.45,2.8,-2]} size={[.2,5.6,16.5]} m={m.stone}/>
   {[-1.2,-4.7,-8.2].map(z=><group key={z} position={[sign*3.95,0,z]}>
    <Box p={[0,.17,0]} size={[.88,.32,.88]} m={m.stone}/>
    <Cylinder p={[0,2.72,0]} r={.31} h={4.78} m={m.stone}/>
    <Box p={[0,5.13,0]} size={[.77,.18,.77]} m={m.brass}/>
    <Box p={[0,5.27,0]} size={[.9,.12,.9]} m={m.stone}/>
   </group>)}
   {[-1.2,-4.7,-8.2].map(z=><group key={z} position={[sign*5.29,2.6,z]}>
    <Box p={[0,0,0]} size={[.08,3.95,1.85]} m={m.dark}/>
    <Box p={[-sign*.07,0,0]} size={[.035,3.60,.055]} m={m.emitter}/>
    {[-.85,.85].map(q=><Box key={q} p={[-sign*.04,0,q]} size={[.035,3.95,.045]} m={m.brass}/>)}
   </group>)}
  </group>)}
  {[-3.4,-1.7,0,1.7,3.4].map((x,i)=><group key={x} position={[x,0,-9.86]}>
   <Box p={[0,2.72,0]} size={[1.42,4.78,.10]} m={i===2?m.stone:m.dark}/>
   <Box p={[0,2.72,.07]} size={[.043,4.46,.06]} m={m.brass}/>
   <Box p={[0,5.02,.08]} size={[1.42,.055,.06]} m={m.brass}/>
  </group>)}
  {[-.8,-4.5].map(z=><group key={z} position={[0,4.55,z]}>
   <Cylinder p={[0,.60,0]} r={.025} h={1.05} m={m.brass}/>
   {[.54,.89].map((r,i)=><mesh key={r} material={m.brass} position={[0,-i*.18,0]} rotation={[Math.PI/2,0,0]} castShadow><torusGeometry args={[r,.035,8,48]}/></mesh>)}
   {Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <group key={i} position={[Math.cos(a)*.89,-.22,Math.sin(a)*.89]}><Cylinder p={[0,.075,0]} r={.05} h={.30} m={m.emitter}/><Cylinder p={[0,-.13,0]} r={.071} h={.05} m={m.brass}/></group>;})}
   <pointLight position={[0,-.42,0]} color="#ffdeb0" intensity={37} distance={10}/>
  </group>)}
 </group>;
}
function Dish({m,p=[0,0,0],radius=.44}:{m:M;p?:V;radius?:number}){
 const g=useMemo(()=>new THREE.LatheGeometry([new THREE.Vector2(0,.028),new THREE.Vector2(.47,.028),new THREE.Vector2(.68,.050),new THREE.Vector2(.93,.145),new THREE.Vector2(1,.16),new THREE.Vector2(1,.115),new THREE.Vector2(.9,.075),new THREE.Vector2(.55,0),new THREE.Vector2(0,0)],64),[]);
 return <group position={p} scale={[radius,.42,radius]}><mesh geometry={g} material={m.plate} castShadow receiveShadow/><mesh position={[0,.153,0]} rotation={[-Math.PI/2,0,0]} material={m.brass}><torusGeometry args={[.975,.012,8,64]}/></mesh></group>;
}
function Fruit({p,m,kind,scale=1}:{p:V;m:M;kind:'apple'|'pear';scale?:number}){
 const geo=useMemo(()=>{const g=new THREE.SphereGeometry(1,24,20),v=g.attributes.position;for(let i=0;i<v.count;i++){const x=v.getX(i),y=v.getY(i),z=v.getZ(i),a=Math.atan2(z,x),shape=kind==='pear'?1-.30*y:1-.05*Math.cos(a*5)*Math.pow(Math.abs(y),5);v.setXYZ(i,x*shape,y*(kind==='pear'?1.28:.94),z*shape);}g.computeVertexNormals();return g;},[kind]);
 return <group position={p} scale={scale}><mesh geometry={geo} material={kind==='apple'?m.apple:m.pear} castShadow receiveShadow/><Cylinder p={[0,1.04,0]} r={.035} h={.32} m={m.roast}/></group>;
}
function Bread({m,p,scale=1}:{m:M;p:V;scale?:number}){
 const g=useMemo(()=>{const g=new THREE.SphereGeometry(1,28,18),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),v=1+.045*Math.sin(x*19+y*11+z*17);a.setXYZ(i,x*v,Math.max(-.61,y*v),z*v);}g.computeVertexNormals();return g;},[]);
 return <group position={p} scale={scale}><mesh geometry={g} material={m.bread} scale={[.25,.105,.14]} castShadow receiveShadow/>{[-.075,.015,.10].map(x=><Box key={x} p={[x,.095,0]} size={[.027,.009,.19]} rot={[0,.36,0]} m={m.plate}/>)}</group>;
}
function Grapes({m,p}:{m:M;p:V}){
 const g=useMemo(()=>{const r=rng(301);return Array.from({length:21},(_,i)=>{const row=Math.floor(i/7),a=i*2.39996;return {p:[Math.cos(a)*(.12-row*.028)+(r()-.5)*.035,.05+row*.058,Math.sin(a)*(.14-row*.027)] as V,r:.052+r()*.015};});},[]);
 return <group position={p}>{g.map((q,i)=><mesh key={i} material={m.grape} position={q.p} scale={[1,1.05,1]} castShadow receiveShadow><sphereGeometry args={[q.r,12,10]}/></mesh>)}</group>;
}
function Greens({m,p}:{m:M;p:V}){
 const leaves=useMemo(()=>{const r=rng(84);return Array.from({length:9},(_,i)=>({a:i*2.4,r:.13+r()*.07,s:.08+r()*.045}));},[]);
 return <group position={p}>{leaves.map((l,i)=><mesh key={i} material={m.green} position={[Math.cos(l.a)*l.r,.075,Math.sin(l.a)*l.r]} rotation={[.32,l.a,.25]} scale={[l.s,.018,.14]} castShadow><sphereGeometry args={[1,12,8]}/></mesh>)}</group>;
}
function Meal({m,p,variant=0}:{m:M;p:V;variant?:number}){
 return <group position={p}><Dish m={m}/><Greens m={m} p={[-.16,.037,.035]}/>
  {variant%2===0?<group position={[.09,.13,-.03]}><mesh material={m.roast} scale={[.22,.112,.16]} rotation={[0,.43,0]} castShadow receiveShadow><sphereGeometry args={[1,24,18]}/></mesh>{[-.065,0,.067].map(x=><mesh key={x} material={m.bread} position={[x,.103,0]} scale={[.014,.008,.11]} rotation={[0,.36,0]}><sphereGeometry args={[1,8,6]}/></mesh>)}</group>:<Bread m={m} p={[.07,.11,-.02]} scale={.90}/>}
  {[[-.15,.07,-.16],[-.06,.08,-.21],[.03,.07,-.23]].map((q,i)=><mesh key={i} position={q as V} material={m.pear} scale={[.065,.045,.06]} castShadow><sphereGeometry args={[1,12,10]}/></mesh>)}
 </group>;
}
function Goblet({m,p}:{m:M;p:V}){
 const g=useMemo(()=>new THREE.LatheGeometry([new THREE.Vector2(0,.15),new THREE.Vector2(.055,.15),new THREE.Vector2(.105,.19),new THREE.Vector2(.14,.30),new THREE.Vector2(.136,.39),new THREE.Vector2(.13,.39),new THREE.Vector2(.13,.30),new THREE.Vector2(.097,.20),new THREE.Vector2(.045,.16)],36),[]);
 return <group position={p}><Cylinder p={[0,.018,0]} r={.106} h={.029} m={m.brass}/><Cylinder p={[0,.083,0]} r={.018} h={.13} m={m.brass}/><mesh material={m.glass} geometry={g}/><Cylinder p={[0,.265,0]} r={.114} bottom={.074} h={.12} m={m.wine}/></group>;
}
function Table({m}:{m:M}){
 return <group>
  <Box p={[0,.83,-2.15]} size={[2.38,.14,6.62]} m={m.dark}/>
  <Box p={[0,.91,-2.15]} size={[2.45,.045,6.67]} m={m.stone}/>
  <Box p={[0,.944,-2.15]} size={[.72,.016,6.55]} m={m.runner}/>
  {[-1,1].map(sign=><group key={sign}>
   <Box p={[sign*1.18,.89,-2.15]} size={[.034,.05,6.61]} m={m.brass}/>
   {[-.15,-4.25].map(z=><Box key={z} p={[sign*.90,.42,z]} size={[.16,.85,.16]} m={m.dark}/>)}
  </group>)}
  <Meal m={m} p={[0,.945,-.80]} variant={0}/>
  {[-.64,.64].map((x,i)=><group key={x}>
    {[-2.3,-3.75,-4.9].map((z,j)=><group key={z}><Meal m={m} p={[x,.946,z]} variant={i+j}/><Goblet m={m} p={[x+.36,.946,z-.33]}/></group>)}
   </group>)}
  <Goblet m={m} p={[-.64,.945,-1.34]}/>
  <group position={[.02,.946,-1.62]}><Dish m={m} radius={.39}/><Fruit m={m} p={[-.14,.16,-.03]} kind="apple" scale={.118}/><Fruit m={m} p={[.105,.20,-.04]} kind="pear" scale={.13}/><Grapes m={m} p={[.02,.044,.12]}/></group>
  <group position={[0,.947,-3.04]}><Dish m={m} radius={.42}/><Bread m={m} p={[0,.14,0]}/><Bread m={m} p={[.11,.11,.18]} scale={.77}/><Fruit m={m} p={[-.12,.17,-.17]} kind="apple" scale={.13}/></group>
 </group>;
}
function cameraAt(f:number):{p:V;t:V;fov:number}{
 if(f<76){const t=smooth(f/75);return {p:mix([1.26,1.84,1.50],[1.00,1.70,1.15],t),t:mix([.01,1.02,-.83],[-.04,1.08,-1.12],t),fov:51};}
 const t=smooth((f-76)/51);return {p:mix([.70,2.15,5.9],[.36,2.43,5.45],t),t:mix([0,1.83,-3.65],[0,2.03,-4.8],t),fov:55};
}
function Camera({f}:{f:number}){const c=useThree(s=>s.camera) as THREE.PerspectiveCamera;useLayoutEffect(()=>{const k=cameraAt(f);c.position.set(...k.p);c.lookAt(...k.t);c.fov=k.fov;c.updateProjectionMatrix();c.updateMatrixWorld();},[c,f]);return null;}
function World({f}:{f:number}){
 const m=usePalaceMaterials();
 return <>
  <color attach="background" args={['#77746a']}/><Camera f={f}/><fog attach="fog" args={['#6f6e64',20,45]}/>
  <hemisphereLight args={['#f3e8cc','#6d5a40',1.25]}/><ambientLight intensity={.32} color="#e1dcc7"/>
  <spotLight position={[1.6,4.9,1.1]} target-position={[0,.96,-1.3]} color="#ffe2b4" intensity={91} angle={.66} penumbra={.82} distance={15} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0003}/>
  <directionalLight position={[-4,4.2,2.2]} color="#e4edf0" intensity={1.65}/>
  <Hall m={m}/><Table m={m}/>
 </>;
}
export const capitolDuration=plan.duration;
export const PanemV9Capitol:FC<{voice?:boolean;sound?:boolean}>=({voice=true,sound=true})=>{
 const f=useCurrentFrame(),{width,height}=useVideoConfig(),s=width/720,c=cameraAt(f),files=new Set(getStaticFiles().map(a=>a.name)),cue=plan.cues.find(q=>q.from<=f&&f<q.to);
 const title=smooth((f-76)/10)*(1-smooth((f-114)/12));
 return <AbsoluteFill style={{background:'#202522',overflow:'hidden'}}>
  <ThreeCanvas width={width} height={height} shadows camera={{position:c.p,fov:c.fov,near:.03,far:50}} gl={{antialias:true}}><World f={f}/></ThreeCanvas>
  <AbsoluteFill style={{pointerEvents:'none',background:'radial-gradient(ellipse at 52% 46%,transparent 40%,#14161048 100%),linear-gradient(180deg,#171a1955,transparent 24%,transparent 75%,#121512c2 100%)'}}/>
  <svg width="100%" height="100%" viewBox="0 0 720 1280" preserveAspectRatio="none" style={{position:'absolute',inset:0,pointerEvents:'none'}}><defs><filter id="capitol-grain"><feTurbulence type="fractalNoise" baseFrequency=".81" numOctaves="2" seed={7+Math.floor(f/2)%13}/></filter></defs><rect width="720" height="1280" filter="url(#capitol-grain)" opacity=".026" style={{mixBlendMode:'soft-light'}}/></svg>
  <div style={{position:'absolute',width:720,height:1280,transform:'scale('+s+')',transformOrigin:'top left',pointerEvents:'none',fontFamily:'Arial,sans-serif',color:'#fff3da'}}>
   <div style={{position:'absolute',left:46,top:66,fontSize:18,letterSpacing:3,opacity:title,textShadow:'0 2px 8px #111'}}>PANEM / CENTRO DEL PODER</div>
   <div style={{position:'absolute',left:43,top:99,fontSize:66,fontWeight:800,letterSpacing:-1.1,opacity:title,textShadow:'0 3px 14px #111'}}>El Capitolio</div>
   {cue&&<div style={{position:'absolute',left:44,right:44,top:1124,height:104,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontSize:28,fontWeight:600,lineHeight:1.15,textShadow:'0 3px 6px #000,0 0 12px #000'}}>{cue.text}</div>}
   <div style={{position:'absolute',left:46,bottom:24,fontSize:14,letterSpacing:.8,color:'#e1d5b9',textShadow:'0 2px 6px #000'}}>RECREACIÓN 3D CONCEPTUAL</div>
  </div>
  {voice&&files.has(root+plan.audio)&&<Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>}
  {sound&&files.has(root+'audio/v9-capitol-ambience.wav')&&<Audio src={staticFile(root+'audio/v9-capitol-ambience.wav')} volume={.22}/>}
 </AbsoluteFill>;
};
