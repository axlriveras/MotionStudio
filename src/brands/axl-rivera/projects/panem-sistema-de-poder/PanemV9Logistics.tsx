import type {FC} from 'react';
import {useMemo,useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {PanemV9Worker} from './PanemV9Worker';
import plan from './v9-logistics-plan.json';

type V=[number,number,number];
const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const rng=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const x=clamp(n);return x*x*(3-2*x);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const vec=(a:V,b:V,t:number):V=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const headAt=(f:number)=>7-2.8*f/30;

function useMaterials(){
 return useMemo(()=>{
  const make=(kind:'steel'|'stone'|'soil'|'wood'|'cargo',seed:number)=>{
   const n=512,c=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=h.width=h.height=n;
   const a=c.getContext('2d')!,b=h.getContext('2d')!,r=rng(seed),im=a.createImageData(n,n),hm=b.createImageData(n,n);
   const base={steel:[88,95,94],stone:[137,143,136],soil:[81,86,72],wood:[103,81,57],cargo:[43,49,45]}[kind];
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),low=Math.sin(x*.025+y*.021)*Math.sin(y*.033-x*.016);
    const grain=kind==='wood'?Math.sin(y*.083+2*Math.sin(x*.021))*17:low*(kind==='stone'?20:9);
    const noise=(r()-.5)*(kind==='cargo'?83:kind==='soil'?58:28),d=grain+noise;
    im.data.set([base[0]+d,base[1]+d,base[2]+d,255],i);
    const z=128+grain+noise;hm.data.set([z,z,z,255],i);
   }
   a.putImageData(im,0,0);b.putImageData(hm,0,0);
   for(let k=0;k<1300;k++){const x=r()*n,y=r()*n;a.strokeStyle=kind==='steel'?(k%3?'rgba(64,47,31,.19)':'rgba(214,216,202,.16)'):'rgba(20,24,20,.16)';a.lineWidth=.4+r()*1.7;a.beginPath();a.moveTo(x,y);a.lineTo(x+(kind==='wood'?170:r()*12),y+(kind==='steel'?r()*70:r()*5));a.stroke();}
   const t=new THREE.CanvasTexture(c),bt=new THREE.CanvasTexture(h);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=bt.wrapS=bt.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return {t,bt};
  };
  const steel=make('steel',51),stone=make('stone',42),soil=make('soil',771),wood=make('wood',92),cargo=make('cargo',118);
  soil.t.repeat.set(20,70);soil.bt.repeat.set(20,70);
  const mat=(maps:ReturnType<typeof make>,color:string,roughness:number,metalness=0,bump=.04)=>new THREE.MeshStandardMaterial({color,map:maps.t,bumpMap:maps.bt,bumpScale:bump,roughness,metalness});
  return {steel:mat(steel,'#abb2ab',.75,.38,.016),rail:mat(steel,'#c3c3bb',.41,.57,.008),rust:mat(steel,'#85634b',.92,.12,.045),stone:mat(stone,'#d4d8cf',.81),earth:mat(soil,'#b8b7a3',.98,0,.085),wood:mat(wood,'#b3a28b',.94),coal:mat(cargo,'#858982',.94,0,.08),trim:mat(steel,'#454c49',.67,.4),dark:new THREE.MeshStandardMaterial({color:'#34423e',roughness:.81}),glass:new THREE.MeshStandardMaterial({color:'#566b70',metalness:.30,roughness:.35}),lamp:new THREE.MeshStandardMaterial({color:'#e8d6a4',emissive:'#d9c38b',emissiveIntensity:1.35}),city:new THREE.MeshStandardMaterial({color:'#a1aaa2',roughness:.83}),windows:new THREE.MeshStandardMaterial({color:'#566a6c',roughness:.48,metalness:.13})};
 },[]);
}
type M=ReturnType<typeof useMaterials>;
function Block({at,size,mat,rot=[0,0,0],shadow=true}:{at:V;size:V;mat:THREE.Material;rot?:V;shadow?:boolean}){
 return <mesh position={at} rotation={rot} material={mat} castShadow={shadow} receiveShadow><boxGeometry args={size}/></mesh>;
}
function Track({m}:{m:M}){
 const ties=useRef<THREE.InstancedMesh>(null),stones=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{const a=ties.current,b=stones.current;if(!a||!b)return;const r=rng(401),o=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<238;i++){o.position.set(0,.07,28-i*.67);o.rotation.set(0,(r()-.5)*.025,0);o.scale.set(1,1,1);o.updateMatrix();a.setMatrixAt(i,o.matrix);}
  for(let i=0;i<1100;i++){o.position.set((r()-.5)*4.1,.025+r()*.08,28-r()*155);o.rotation.set(r()*6,r()*6,r()*6);const k=.05+r()*.12;o.scale.set(k,k*.6,k*1.3);o.updateMatrix();b.setMatrixAt(i,o.matrix);c.setRGB(.55+r()*.25,.56+r()*.24,.51+r()*.23);b.setColorAt(i,c);}
  for(const v of [a,b]){v.instanceMatrix.needsUpdate=true;if(v.instanceColor)v.instanceColor.needsUpdate=true;v.computeBoundingSphere();}
 },[]);
 return <group>
  <mesh position={[0,-.05,-47]} rotation={[-Math.PI/2,0,0]} material={m.earth} receiveShadow><planeGeometry args={[180,190]}/></mesh>
  <Block at={[0,-.005,-51]} size={[3.15,.08,158]} mat={m.coal} shadow={false}/>
  <instancedMesh ref={ties} args={[undefined,m.wood,238]} receiveShadow><boxGeometry args={[2.60,.16,.20]}/></instancedMesh>
  <instancedMesh ref={stones} args={[undefined,m.stone,1100]} receiveShadow><icosahedronGeometry args={[1,0]}/></instancedMesh>
  {[-.73,.73].map(x=><group key={x}><Block at={[x,.19,-51]} size={[.14,.18,158]} mat={m.rail} shadow={false}/><Block at={[x,.30,-51]} size={[.21,.045,158]} mat={m.rail} shadow={false}/></group>)}
 </group>;
}
function Wheelset({m,z,f}:{m:M;z:number;f:number}){
 return <group position={[0,.61,z]}>
  <mesh rotation={[0,0,Math.PI/2]} material={m.trim}><cylinderGeometry args={[.105,.105,1.64,12]}/></mesh>
  {[-.75,.75].map(x=><group key={x} position={[x,0,0]} rotation={[f*2.8/(.30*30),0,0]}>
   <mesh rotation={[0,0,Math.PI/2]} material={m.rail} castShadow receiveShadow><cylinderGeometry args={[.30,.30,.19,24]}/></mesh>
   <mesh position={[Math.sign(x)*.105,0,0]} rotation={[0,Math.PI/2,0]} material={m.trim}><torusGeometry args={[.19,.026,8,24]}/></mesh>
   <Block at={[Math.sign(x)*.13,0,0]} size={[.035,.32,.055]} mat={m.trim} shadow={false}/>
  </group>)}
 </group>;
}
function CoalLoad({m,index}:{m:M;index:number}){
 const ref=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{const v=ref.current;if(!v)return;const r=rng(1631+index),o=new THREE.Object3D(),c=new THREE.Color();for(let i=0;i<46;i++){o.position.set((r()-.5)*1.48,1.64+r()*.15,(r()-.5)*3.7);o.rotation.set(r()*6,r()*6,r()*6);const k=.13+r()*.18;o.scale.set(k,k*.65,k*1.4);o.updateMatrix();v.setMatrixAt(i,o.matrix);c.setRGB(.72+r()*.24,.73+r()*.23,.68+r()*.22);v.setColorAt(i,c);}v.instanceMatrix.needsUpdate=true;if(v.instanceColor)v.instanceColor.needsUpdate=true;v.computeBoundingSphere();},[index]);
 return <instancedMesh ref={ref} args={[undefined,m.coal,46]} receiveShadow castShadow><icosahedronGeometry args={[1,0]}/></instancedMesh>;
}
function Wagon({m,index,f,z}:{m:M;index:number;f:number;z:number}){
 return <group position={[0,0,z]}>
  <Block at={[0,.92,0]} size={[1.98,.24,4.32]} mat={m.trim}/>
  <Block at={[0,1.12,0]} size={[1.77,.18,3.98]} mat={m.rust}/>
  {[-1,1].map(side=><group key={side}>
   <Block at={[side*.86,1.46,0]} size={[.10,.76,4.02]} mat={index%2?m.steel:m.rust}/>
   <Block at={[0,1.46,side*1.97]} size={[1.72,.76,.10]} mat={m.steel}/>
   <Block at={[side*.91,1.88,0]} size={[.145,.11,4.10]} mat={m.trim}/>
   {[-1.76,-.90,0,.90,1.76].map(z0=><Block key={z0} at={[side*.94,1.47,z0]} size={[.09,.76,.10]} mat={m.trim}/>)}
  </group>)}
  <CoalLoad m={m} index={index}/>
  {[-1.30,1.30].map(z0=><Wheelset key={z0} m={m} f={f} z={z0}/>)}
  <Block at={[0,.86,-2.25]} size={[.22,.15,.40]} mat={m.trim}/>
 </group>;
}
function Train({m,f}:{m:M;f:number}){
 const head=headAt(f);
 return <group position={[0,0,head]}>
  <Block at={[0,.98,0]} size={[2.02,.36,4.8]} mat={m.trim}/>
  <Block at={[0,1.82,.05]} size={[1.88,1.46,4.3]} mat={m.steel}/>
  <Block at={[0,2.68,-1.10]} size={[1.83,1.16,1.75]} mat={m.steel}/>
  <Block at={[0,3.30,-1.10]} size={[2.0,.10,1.91]} mat={m.trim}/>
  {[-.45,.45].map(x=><group key={x}><Block at={[x,2.77,-2.001]} size={[.68,.54,.025]} mat={m.glass}/><Block at={[x,1.76,-2.20]} size={[.20,.18,.12]} mat={m.lamp}/></group>)}
  {[-1,1].map(side=><group key={side}>
   <Block at={[side*.95,2.77,-1.04]} size={[.02,.52,.66]} mat={m.glass}/>
   {Array.from({length:9},(_,i)=><Block key={i} at={[side*.95,1.91,-.05+i*.20]} size={[.045,.56,.035]} mat={m.trim} shadow={false}/>)}
   <Block at={[side*1.00,1.08,-.2]} size={[.12,.08,4.32]} mat={m.rail}/>
  </group>)}
  {[-1.48,1.48].map(z=><Wheelset key={z} m={m} f={f} z={z}/>)}
  {Array.from({length:7},(_,i)=><Wagon key={i} m={m} index={i} f={f} z={4.65+i*4.53}/>)}
 </group>;
}
function Yard({m}:{m:M}){
 return <group>
  {[-5,-16,-28,-40].map(z=><group key={z}>
   <Block at={[5.65,.38,z]} size={[5.5,.76,10.4]} mat={m.stone}/>
   <Block at={[6.5,2.90,z]} size={[4.1,4.5,7.8]} mat={m.stone}/>
   <Block at={[6.5,5.23,z]} size={[4.7,.18,8.4]} mat={m.trim}/>
   <Block at={[4.42,2.11,z]} size={[.035,2.6,2.55]} mat={m.dark}/>
   {Array.from({length:9},(_,i)=><Block key={i} at={[4.39,.90+i*.26,z]} size={[.045,.025,2.55]} mat={m.steel} shadow={false}/>)}
   {[-2.8,2.8].map(a=><Block key={a} at={[4.41,3.89,z+a]} size={[.05,.68,.9]} mat={m.glass}/>)}
  </group>)}
  {[-10,-31,-52].map((z,i)=><group key={z} position={[-4.2,0,z]}>
   <Block at={[0,3.45,0]} size={[.22,6.9,.24]} mat={m.rust}/>
   <Block at={[0,.18,0]} size={[.69,.35,.64]} mat={m.stone}/>
   <Block at={[1.6,6.8,0]} size={[3.4,.20,.24]} mat={m.steel}/>
   <Block at={[2.9,6.55,0]} size={[.29,.26,.34]} mat={m.lamp}/>
   {i===1&&<Block at={[1.0,4.35,0]} size={[.085,4.6,.08]} mat={m.trim}/>}
  </group>)}
  {Array.from({length:9},(_,i)=><group key={i} position={[-5.4-i%3*1.5,.18,-11-Math.floor(i/3)*2.2]}>
   <Block at={[0,.48,0]} size={[1.22,.96,1.82]} mat={i%2?m.steel:m.wood}/>
   {[-.48,.48].map(x=><Block key={x} at={[x,.48,.93]} size={[.06,.98,.06]} mat={m.trim}/>)}
  </group>)}
 </group>;
}
function City({m}:{m:M}){
 const buildings=useRef<THREE.InstancedMesh>(null),windows=useRef<THREE.InstancedMesh>(null);
 const blocks=useMemo(()=>{const r=rng(499);return Array.from({length:57},(_,i)=>{const col=i%11-5,row=Math.floor(i/11);const x=col*5.5+(r()-.5)*2.2,z=-93-row*9.2-r()*3.4,h=7+r()*17+(col===0?7:0);return {x,z,h,w:2.4+r()*2.4,d:3+r()*2.4};});},[]);
 useLayoutEffect(()=>{const a=buildings.current,b=windows.current;if(!a||!b)return;const o=new THREE.Object3D(),r=rng(889),c=new THREE.Color();let k=0;
  blocks.forEach((q,i)=>{o.position.set(q.x,q.h*.5,q.z);o.rotation.set(0,0,0);o.scale.set(q.w,q.h,q.d);o.updateMatrix();a.setMatrixAt(i,o.matrix);c.setRGB(.75+r()*.21,.78+r()*.18,.76+r()*.20);a.setColorAt(i,c);
   for(let row=0;row<9;row++)for(let j=0;j<3;j++){o.position.set(q.x+(j-1)*q.w*.28,1.1+row*(q.h-2)/9,q.z+q.d*.5+.014);o.scale.set(q.w*.16,.37,.027);o.updateMatrix();b.setMatrixAt(k++,o.matrix);}
  });
  for(const v of [a,b]){v.instanceMatrix.needsUpdate=true;if(v.instanceColor)v.instanceColor.needsUpdate=true;v.computeBoundingSphere();}
 },[blocks]);
 return <group>
  <instancedMesh ref={buildings} args={[undefined,m.city,blocks.length]} receiveShadow><boxGeometry args={[1,1,1]}/></instancedMesh>
  <instancedMesh ref={windows} args={[undefined,m.windows,blocks.length*27]}><boxGeometry args={[1,1,1]}/></instancedMesh>
  <group position={[0,0,-75]}>
   {[-5.8,5.8].map(x=><group key={x}><Block at={[x,4.1,0]} size={[3.3,8.2,4.2]} mat={m.stone}/><Block at={[x,8.36,0]} size={[3.8,.55,4.55]} mat={m.steel}/>{[-1.0,1.0].map(a=><Block key={a} at={[x+a,4.3,2.12]} size={[.11,7.3,.065]} mat={m.trim}/>)}</group>)}
   <Block at={[0,7.68,0]} size={[12.2,1.66,3.8]} mat={m.stone}/><Block at={[0,8.57,0]} size={[13,.20,4.1]} mat={m.trim}/>
  </group>
 </group>;
}
function Hills({m}:{m:M}){
 return <group>{Array.from({length:12},(_,i)=><mesh key={i} position={[(i-5.5)*22,-5,-148-(i%3)*9]} scale={[21,14+(i%4)*4,24]} rotation={[0,i*.71,0]} material={m.city}><icosahedronGeometry args={[1,2]}/></mesh>)}</group>;
}
function cameraAt(f:number):{p:V;t:V;fov:number}{
 const h=headAt(f);
 if(f<129){const t=smooth(f/128);return {p:vec([-3.4,1.16,h+2.5],[-3.05,1.47,h+2.1],t),t:vec([-.12,1.44,h+5.5],[.02,1.44,h+3.9],t),fov:52};}
 if(f<262){const t=smooth((f-129)/132);return {p:vec([-11,6.2,h+12],[-8.7,7.5,h+10],t),t:vec([0,2.5,h-9],[0,3.1,h-14],t),fov:53};}
 if(f<380){const t=smooth((f-262)/117);return {p:vec([-6.4,1.72,-11.4],[-5.7,1.58,-13.1],t),t:vec([-1.8,1.4,-23],[-1.2,1.34,-27],t),fov:52};}
 if(f<481){const t=smooth((f-380)/100);return {p:vec([-10.2,4.6,-27],[-9.5,4.75,-28],t),t:[0,5.0,-80],fov:48};}
 const t=smooth((f-481)/183);return {p:vec([-7.4,2.35,-30],[-5.6,3.7,-38],t),t:vec([0,3.4,-76],[0,8.1,-99],t),fov:49};
}
function Camera({f}:{f:number}){const c=useThree(s=>s.camera) as THREE.PerspectiveCamera;useLayoutEffect(()=>{const k=cameraAt(f);c.position.set(...k.p);c.lookAt(...k.t);c.fov=k.fov;c.updateProjectionMatrix();c.updateMatrixWorld();},[c,f]);return null;}
function World({f}:{f:number}){
 const m=useMaterials();
 return <>
  <color attach="background" args={['#aebcb8']}/><fogExp2 attach="fog" args={['#a7b8b4',.012]}/><Camera f={f}/>
  <hemisphereLight args={['#d1e1e5','#666b58',1.35]}/>
  <directionalLight position={[-11,16,7]} color="#ffe9c6" intensity={2.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-28} shadow-camera-right={28} shadow-camera-top={28} shadow-camera-bottom={-28} shadow-bias={-.00045}/>
  <Track m={m}/><Yard m={m}/><Train m={m} f={f}/><City m={m}/><Hills m={m}/>
  {f>=262&&f<380&&<><PanemV9Worker frame={f-262} x={-3.05} startZ={-17.9} speed={.66} variant={1}/><PanemV9Worker frame={f-262} x={-3.64} startZ={-24.1} speed={.72} phase={.31}/></>}
 </>;
}
export const logisticsDuration=plan.duration;
export const PanemV9Logistics:FC<{voice?:boolean;sound?:boolean}>=({voice=true,sound=true})=>{
 const f=useCurrentFrame(),{width,height}=useVideoConfig(),scale=width/720,c=cameraAt(f),files=new Set(getStaticFiles().map(a=>a.name)),cue=plan.cues.find(x=>x.from<=f&&f<x.to);
 const title=smooth(f/13)*(1-smooth((f-103)/20)),limits=smooth((f-380)/18)*(1-smooth((f-465)/16)),end=smooth((f-546)/24);
 return <AbsoluteFill style={{background:'#17201e',overflow:'hidden'}}>
  <ThreeCanvas width={width} height={height} shadows camera={{position:c.p,fov:c.fov,near:.035,far:220}} gl={{antialias:true}}><World f={f}/></ThreeCanvas>
  <AbsoluteFill style={{pointerEvents:'none',background:'radial-gradient(ellipse at 50% 45%,transparent 37%,#101b1b63 100%),linear-gradient(180deg,#10202184,transparent 28%,transparent 69%,#0a1313d2 100%)'}}/>
  <svg width="100%" height="100%" viewBox="0 0 720 1280" preserveAspectRatio="none" style={{position:'absolute',inset:0,pointerEvents:'none'}}><defs><filter id="logistics-grain"><feTurbulence type="fractalNoise" baseFrequency=".79" numOctaves="2" seed={11+Math.floor(f/2)%13}/></filter></defs><rect width="720" height="1280" filter="url(#logistics-grain)" opacity=".033" style={{mixBlendMode:'soft-light'}}/></svg>
  <div style={{position:'absolute',width:720,height:1280,transform:'scale('+scale+')',transformOrigin:'top left',color:'#f0e9d9',fontFamily:'Arial,sans-serif',pointerEvents:'none',textShadow:'0 3px 12px #101716'}}>
   <div style={{position:'absolute',left:44,top:69,fontSize:18,letterSpacing:2.8,color:'#e0c69a',opacity:title}}>PANEM / ECONOMÍA</div>
   <div style={{position:'absolute',left:41,top:108,width:630,fontSize:63,fontWeight:800,lineHeight:1.01,letterSpacing:-1.5,opacity:title}}>Economía<br/>extractiva</div>
   <div style={{position:'absolute',left:45,top:145,width:625,fontSize:51,lineHeight:1.05,fontWeight:800,letterSpacing:-1,opacity:limits}}>No hay cifras<br/>de PIB ni presupuestos.</div>
   <div style={{position:'absolute',left:45,top:100,width:630,fontSize:58,lineHeight:1.04,fontWeight:800,letterSpacing:-1,opacity:end}}>Producir no es<br/>distribuir.</div>
   {cue&&<div style={{position:'absolute',left:44,right:44,top:1124,height:104,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontSize:28,fontWeight:600,lineHeight:1.15,textShadow:'0 3px 6px #000,0 0 12px #000'}}>{cue.text}</div>}
   <div style={{position:'absolute',left:46,bottom:24,fontSize:14,letterSpacing:.8,color:'#ddd8c5'}}>CORREDOR CONCEPTUAL · NO ES UN MAPA CANÓNICO</div>
  </div>
  {voice&&files.has(root+plan.audio)&&<Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>}
  {sound&&files.has(root+'audio/v9-logistics-ambience.wav')&&<Audio src={staticFile(root+'audio/v9-logistics-ambience.wav')} volume={.24}/>}
 </AbsoluteFill>;
};
