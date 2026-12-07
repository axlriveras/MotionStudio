import type {FC} from 'react';
import {useMemo,useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,getStaticFiles,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import plan from './v9-fence-plan.json';

type V=[number,number,number];
const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const rng=(n:number)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
const lerp=(a:V,b:V,t:number):V=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
// Broad, continuous terrain with shallow relief around the perimeter.
const heightAt=(x:number,z:number)=>.12*Math.sin(z*.23)+.11*Math.sin(x*.5+z*.12)+.065*Math.sin(x*1.8+z*.7)+Math.max(0,-x-9)*.038;
function useMaterials(){
 return useMemo(()=>{
  const texture=(base:string,mode:'ground'|'bark'|'wood'|'metal',seed:number)=>{
   const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d')!,r=rng(seed);
   ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
   for(let i=0;i<25000;i++){const x=r()*512,y=r()*512;ctx.fillStyle=i%4?'rgba(17,20,16,.15)':'rgba(183,165,122,.12)';ctx.fillRect(x,y,1+r()*(mode==='ground'?7:3),1+r()*6);}
   if(mode==='bark'||mode==='wood')for(let i=0;i<2100;i++){const x=r()*512,y=r()*512;ctx.strokeStyle=i%3?'rgba(15,19,16,.25)':'rgba(179,161,123,.14)';ctx.lineWidth=.6+r()*2;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+1,y+40,x-4,y+100,x+3,y+160);ctx.stroke();}
   if(mode==='metal')for(let i=0;i<3500;i++){ctx.fillStyle='rgba(154,79,40,.15)';ctx.fillRect(r()*512,r()*512,2+r()*5,1+r()*8);}
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  };
  const ground=texture('#62654e','ground',49);ground.repeat.set(20,24);
  const bark=texture('#55584a','bark',71),wood=texture('#716b58','wood',77),metal=texture('#616862','metal',79);
  return {ground:new THREE.MeshStandardMaterial({map:ground,bumpMap:ground,bumpScale:.065,roughness:1}),bark:new THREE.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.075,roughness:1}),wood:new THREE.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.035,roughness:.94}),steel:new THREE.MeshStandardMaterial({map:metal,roughness:.72,metalness:.3}),leaf:new THREE.MeshStandardMaterial({color:'#8d9b75',roughness:1,flatShading:true}),grass:new THREE.MeshStandardMaterial({color:'#a3a47c',roughness:1,side:THREE.DoubleSide}),roof:new THREE.MeshStandardMaterial({color:'#454e4b',roughness:.84,metalness:.18})};
 },[]);
}
type Mats=ReturnType<typeof useMaterials>;
function Box({at,size,mat,rotation=[0,0,0]}:{at:V;size:V;mat:THREE.Material;rotation?:V}){
 return <mesh position={at} rotation={rotation} material={mat} receiveShadow castShadow><boxGeometry args={size}/></mesh>;
}
function Land({m}:{m:Mats}){
 const geo=useMemo(()=>{
  const g=new THREE.PlaneGeometry(110,150,100,120);g.rotateX(-Math.PI/2);g.translate(0,0,-45);
  const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,heightAt(p.getX(i),p.getZ(i)));p.needsUpdate=true;g.computeVertexNormals();return g;
 },[]);
 return <mesh geometry={geo} material={m.ground} receiveShadow/>;
}
function Fence({m}:{m:Mats}){
 const wires=useMemo(()=>{
  const v:number[]=[],n=280,dx=.016;
  for(let i=0;i<n;i++){const z=10-i*.17;const y=heightAt(0,z);for(const side of [-1,1])for(let k=0;k<8;k++){
   const z1=z+side*.17;const y1=heightAt(0,z1);v.push(dx,y+.22+k*.29,z,dx,y1+.22+(k+1)*.29,z1);
  }}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));return g;
 },[]);
 const r=useMemo(()=>Array.from({length:18},(_,i)=>10-i*2.8),[]);
 return <group>
  {r.map((z,i)=><group key={z} position={[0,heightAt(0,z),z]}>
   <mesh material={m.steel} castShadow receiveShadow position={[0,1.38,0]}><cylinderGeometry args={[.064,.085,2.88,10]}/></mesh>
   <Box at={[0,.11,0]} size={[.25,.25,.29]} mat={m.steel}/>
   {i%3===0&&<Box at={[.23,1.11,.08]} size={[.09,2.5,.09]} rotation={[0,0,-.19]} mat={m.steel}/>}
  </group>)}
  <lineSegments geometry={wires}><lineBasicMaterial color="#868b81" transparent opacity={.75}/></lineSegments>
  {[.23,2.54].map(y=><mesh key={y} material={m.steel} position={[0,y,-13.8]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.018,.018,47.5,8]}/></mesh>)}
 </group>;
}
// Alpha-tested needle cards are crossed in 3D at each radial branch,
// not camera-facing billboards. Their shadows use the same cutout.
function useNeedles(){
 return useMemo(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d')!,r=rng(854);
  ctx.clearRect(0,0,512,256);
  ctx.lineCap='round';
  const stroke=(x:number,y:number,x1:number,y1:number,color:string,width:number)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke();};
  stroke(12,128,503,128,'#555546',3);
  for(let i=0;i<27;i++){
   const x=22+i*17.6,t=x/512,span=105*(Math.sin(Math.PI*t)**.65)*(1-t*.47);
   for(const side of [-1,1]){
    const tipX=x+34+r()*35,tipY=128+side*span*(.66+r()*.34);
    stroke(x,128,tipX,tipY,'#434e3a',1.6);
    for(let j=0;j<14;j++){
     const u=j/14,bx=mix(x,tipX,u),by=mix(128,tipY,u),l=11+r()*22*(1-u*.42);
     for(const side2 of [-1,1])stroke(bx,by,bx+side2*l*.84+5,by+side*l*.75,['#525e43','#697557','#344832','#819071'][Math.floor(r()*4)],1.35+r()*1.25);
    }
   }
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  const mat=new THREE.MeshStandardMaterial({map:t,alphaTest:.31,side:THREE.DoubleSide,roughness:1,color:'#bac5a8'});
  const geo=new THREE.BufferGeometry();
  // Two intersecting quads; length runs along local X; UV origin is at the base.
  const positions=[0,0,-.5,1,-.10,-.5,1,-.10,.5,0,0,.5,0,-.28,0,1,-.30,0,1,.18,0,0,.28,0];
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));geo.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);geo.computeVertexNormals();
  return {mat,geo};
 },[]);
}
function Forest({m}:{m:Mats}){
 const trunks=useRef<THREE.InstancedMesh>(null),crowns=useRef<THREE.InstancedMesh>(null),branches=useRef<THREE.InstancedMesh>(null);
 const needles=useNeedles(),tiers=9,radials=7,branchCount=tiers*radials;
 const forest=useMemo(()=>{
  const r=rng(617);return Array.from({length:96},(_,i)=>{
   const x=i<12?-3.5-r()*5:-4-r()*33,z=7-r()*86,h=6.8+r()*8.8;
   return {x,z,y:heightAt(x,z),h,r:.10+r()*.15,w:1.5+r()*1.2,rot:r()*6.28,green:r()};
  });
 },[]);
 useLayoutEffect(()=>{
  const a=trunks.current,b=crowns.current,c=branches.current;if(!a||!b||!c)return;
  const o=new THREE.Object3D(),r=rng(433),color=new THREE.Color();let j=0,k=0;
  forest.forEach((q,i)=>{
   o.position.set(q.x,q.y+q.h*.5,q.z);o.rotation.set(.018*Math.sin(i),q.rot,.015*Math.cos(i));o.scale.set(q.r,q.h,q.r);o.updateMatrix();a.setMatrixAt(i,o.matrix);
   for(let n=0;n<tiers;n++){
    const h=q.h*(.30+n*.080),spread=q.w*(1-n*.091);
    for(let v=0;v<radials;v++){
     const angle=q.rot+v*2*Math.PI/radials+n*.91+(r()-.5)*.30,len=spread*(.80+r()*.36);
     o.position.set(q.x+(r()-.5)*.08,q.y+h+(r()-.5)*.27,q.z+(r()-.5)*.08);o.rotation.set(.10*(r()-.5),angle,-.09-r()*.14);o.scale.set(len,1.10+r()*.38,Math.max(.38,len*.65));o.updateMatrix();b.setMatrixAt(j,o.matrix);
     color.setRGB(.62+q.green*.26+r()*.09,.70+q.green*.18,.56+q.green*.24);b.setColorAt(j++,color);
    }
   }
   for(let n=0;n<5;n++){
    const angle=q.rot+n*2.23,from=new THREE.Vector3(q.x,q.y+q.h*(.33+n*.095),q.z),to=from.clone().add(new THREE.Vector3(Math.cos(angle)*q.w*.75,-.21,Math.sin(angle)*q.w*.75));
    o.position.copy(from.clone().add(to).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize());o.scale.set(q.r*.27,from.distanceTo(to),q.r*.27);o.updateMatrix();c.setMatrixAt(k++,o.matrix);
   }
  });
  for(const mesh of [a,b,c]){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();}
 },[forest,branchCount]);
 return <group>
  <instancedMesh ref={trunks} args={[undefined,m.bark,forest.length]} castShadow receiveShadow><cylinderGeometry args={[.22,1,1,12]}/></instancedMesh>
  <instancedMesh ref={branches} args={[undefined,m.bark,forest.length*5]} castShadow><cylinderGeometry args={[.18,1,1,6]}/></instancedMesh>
  <instancedMesh ref={crowns} args={[needles.geo,needles.mat,forest.length*branchCount]} castShadow receiveShadow/>
 </group>;
}
function Grass({m,frame}:{m:Mats;frame:number}){
 const ref=useRef<THREE.InstancedMesh>(null);
 const patches=useMemo(()=>{const r=rng(124);return Array.from({length:1600},(_,i)=>({x:(i<600?-.2:1.0)+(r()-.5)*(i<600?3.7:25),z:10-r()*65,s:.10+r()*.24,a:r()*6.28,c:r()}));},[]);
 useLayoutEffect(()=>{const mesh=ref.current;if(!mesh)return;const o=new THREE.Object3D(),col=new THREE.Color();patches.forEach((q,i)=>{
   o.position.set(q.x,heightAt(q.x,q.z)+q.s*.5,q.z);o.rotation.set(.10*Math.sin(q.a+frame*.025),q.a,.09*Math.cos(q.a+frame*.018));o.scale.set(q.s*.42,q.s,q.s*.42);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);col.setRGB(.52+q.c*.25,.58+q.c*.24,.40+q.c*.22);mesh.setColorAt(i,col);
  });mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();
 },[patches,frame]);
 const blades=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.15,-.5,0,.15,-.5,0,0,.5,.09,0,-.5,-.15,0,-.5,.15,.08,.5,0],3));g.computeVertexNormals();return g;},[]);
 return <instancedMesh ref={ref} args={[blades,m.grass,patches.length]} receiveShadow/>;
}
function Houses({m}:{m:Mats}){
 const windows=useMemo(()=>new THREE.MeshStandardMaterial({color:'#8e8b72',emissive:'#6c5234',emissiveIntensity:.35,roughness:.8}),[]);
 return <group>{[[-11,3.8],[-19,6.5],[-27,4.8],[-34,8.8]].map(([z,x],i)=><group key={i} position={[x,heightAt(x,z),z]} rotation={[0,.08*(i-1),0]}>
   <Box at={[0,1.05,0]} size={[3.8,2.2,3.2]} mat={m.wood}/>
   <Box at={[0,2.55,-.81]} size={[4.15,.12,2.03]} rotation={[.42,0,0]} mat={m.roof}/>
   <Box at={[0,2.55,.81]} size={[4.15,.12,2.03]} rotation={[-.42,0,0]} mat={m.roof}/>
   <Box at={[-1.18,1.27,1.61]} size={[.72,.64,.045]} mat={windows}/>
   <Box at={[.36,.80,1.61]} size={[.85,1.62,.08]} mat={m.roof}/>
   {Array.from({length:10},(_,j)=><Box key={j} at={[0,.19+j*.20,1.63]} size={[3.8,.028,.035]} mat={m.wood}/>)}
   <Box at={[-1.18,1.27,1.67]} size={[.055,.64,.035]} mat={m.roof}/><Box at={[-1.18,1.27,1.67]} size={[.72,.055,.035]} mat={m.roof}/>
   <Box at={[1.25,2.62,-.7]} size={[.30,1.18,.31]} mat={m.roof}/>
  </group>)}</group>;
}
function Distance(){
 return <group>{Array.from({length:11},(_,i)=><mesh key={i} position={[(i-5)*16,-2,-90-i%3*11]} scale={[17,9+i%4*2,16]} rotation={[0,i,0]}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={i%2?'#667873':'#788680'} roughness={1} flatShading/></mesh>)}</group>;
}
function cameraAt(f:number):{p:V;target:V;fov:number}{
 if(f<75){const t=smooth(f/74);return {p:lerp([4.9,2.08,7.4],[3.8,1.90,4.8],t),target:lerp([2.0,1.42,-10],[1.8,1.35,-13],t),fov:56};}
 if(f<152){const t=smooth((f-75)/76);return {p:lerp([1.8,1.63,3.3],[1.25,1.57,.55],t),target:lerp([-.7,1.25,-6.0],[-.6,1.3,-9.0],t),fov:58};}
 const t=smooth((f-152)/105);return {p:lerp([-3.8,1.54,1.9],[-4.2,1.72,-2.2],t),target:lerp([-8.1,1.4,-17],[-11.1,1.7,-23],t),fov:55};
}
function Camera({f}:{f:number}){
 const c=useThree(s=>s.camera) as THREE.PerspectiveCamera;
 useLayoutEffect(()=>{const v=cameraAt(f);c.position.set(v.p[0]+Math.sin(f*.072)*.013,v.p[1]+Math.sin(f*.091)*.009,v.p[2]);c.lookAt(...v.target);c.fov=v.fov;c.updateProjectionMatrix();c.updateMatrixWorld();},[c,f]);return null;
}
function World({frame}:{frame:number}){
 const m=useMaterials();
 return <>
  <color attach="background" args={['#9faeaa']}/><fogExp2 attach="fog" args={['#a0afaa',.026]}/>
  <Camera f={frame}/>
  <hemisphereLight args={['#c5dce1','#555442',1.65]}/>
  <directionalLight position={[-12,14,5]} color="#f6e3bb" intensity={1.95} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-bias={-.0005}/>
  <Land m={m}/><Distance/><Forest m={m}/><Houses m={m}/><Fence m={m}/><Grass m={m} frame={frame}/>
 </>;
}
export const fenceDuration=plan.duration;
export const PanemV9Fence:FC<{voice?:boolean;sound?:boolean}>=({voice=true,sound=true})=>{
 const f=useCurrentFrame(),{width,height}=useVideoConfig(),scale=width/720,files=new Set(getStaticFiles().map(a=>a.name)),cue=plan.cues.find(c=>c.from<=f&&f<c.to),c=cameraAt(f);
 const label=smooth(f/12)*(1-smooth((f-55)/18));
 return <AbsoluteFill style={{background:'#596964',overflow:'hidden'}}>
  <ThreeCanvas width={width} height={height} shadows camera={{position:c.p,fov:c.fov,near:.04,far:180}} gl={{antialias:true}}><World frame={f}/></ThreeCanvas>
  <AbsoluteFill style={{pointerEvents:'none',background:'radial-gradient(ellipse at 48% 45%,transparent 38%,#14232277 100%),linear-gradient(180deg,#15202165,transparent 22%,transparent 74%,#0a1110b8)'}}/>
  <svg width="100%" height="100%" viewBox="0 0 720 1280" preserveAspectRatio="none" style={{position:'absolute',inset:0,pointerEvents:'none'}}><defs><filter id="fence-grain"><feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="2" seed={29+Math.floor(f/2)%13}/></filter></defs><rect width="720" height="1280" opacity=".035" filter="url(#fence-grain)" style={{mixBlendMode:'soft-light'}}/></svg>
  <div style={{position:'absolute',width:720,height:1280,transform:'scale('+scale+')',transformOrigin:'top left',fontFamily:'Arial,sans-serif',color:'#f0e9da',pointerEvents:'none'}}>
   <div style={{position:'absolute',left:47,top:65,fontSize:19,letterSpacing:3,opacity:label,color:'#e1ce9e',textShadow:'0 2px 9px #151b17'}}>DISTRITO 12</div>
   <div style={{position:'absolute',left:43,top:99,fontSize:61,fontWeight:800,letterSpacing:-1.5,opacity:label,textShadow:'0 3px 14px #121916'}}>El perímetro</div>
   {cue&&<div style={{position:'absolute',left:44,right:44,top:1124,height:104,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontSize:28,fontWeight:600,lineHeight:1.15,textShadow:'0 3px 6px #000,0 0 12px #000'}}>{cue.text}</div>}
   <div style={{position:'absolute',left:46,bottom:24,fontSize:14,letterSpacing:.8,color:'#d5d3c6',textShadow:'0 2px 6px #000'}}>RECREACIÓN 3D CONCEPTUAL</div>
  </div>
  {voice&&files.has(root+plan.audio)&&<Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>}
  {sound&&files.has(root+'audio/v9-fence-ambience.wav')&&<Audio src={staticFile(root+'audio/v9-fence-ambience.wav')} volume={.24}/>}
 </AbsoluteFill>;
};
