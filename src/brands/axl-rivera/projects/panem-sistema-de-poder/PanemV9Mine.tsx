import type {FC} from 'react';
import {useMemo,useLayoutEffect,useRef} from 'react';
import {AbsoluteFill,Audio,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import plan from './v9-mine-plan.json';
import detailCamera from './v9-mine-camera.json';
import {PanemV9Worker} from './PanemV9Worker';

type V=[number,number,number];
const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const bed=root+'audio/v9-mine-ambience.wav';
const seed=(n:number)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const smooth=(v:number)=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t);};
const vec=(a:V,b:V,t:number):V=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const font='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif';

function useWorldMaterials(){
 return useMemo(()=>{
  const canvas=(n:number)=>{const c=document.createElement('canvas');c.width=c.height=n;return c;};
  const n=512,rock=canvas(n),ctx=rock.getContext('2d')!,r=seed(431);
  const h=canvas(n),hc=h.getContext('2d')!;
  const im=ctx.createImageData(n,n),hm=hc.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=(y*n+x)*4;
   const strata=Math.sin(y*.068+Math.sin(x*.035)*2.6)*.5+Math.sin(x*.018+y*.021)*.35+Math.sin(x*.28-y*.083)*.09;
   const v=THREE.MathUtils.clamp(84+strata*41+(r()-.5)*45,24,153);
   im.data.set([v*.91,v*.98,v,255],i);const b=128+strata*44+(r()-.5)*34;hm.data.set([b,b,b,255],i);
  }
  ctx.putImageData(im,0,0);hc.putImageData(hm,0,0);
  for(let i=0;i<180;i++){
   const x=r()*n,y=r()*n,l=8+r()*85;ctx.strokeStyle=i%4?'rgba(7,10,11,.28)':'rgba(164,169,157,.18)';ctx.lineWidth=.5+r()*1.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+l,y+5*r());ctx.lineTo(x+l*1.3,y-4*r());ctx.stroke();
  }
  const wood=canvas(n),wc=wood.getContext('2d')!,wr=seed(915);
  wc.fillStyle='#66503a';wc.fillRect(0,0,n,n);
  for(let i=0;i<3800;i++){const x=wr()*n,y=wr()*n;wc.strokeStyle=i%4?'rgba(25,19,15,.28)':'rgba(174,136,88,.18)';wc.lineWidth=.5+wr()*1.7;wc.beginPath();wc.moveTo(x,y);wc.bezierCurveTo(x+70,y+2,x+160,y-5,x+330,y+3);wc.stroke();}
  const steel=canvas(256),sc=steel.getContext('2d')!,sr=seed(741);
  sc.fillStyle='#51514a';sc.fillRect(0,0,256,256);
  for(let i=0;i<16000;i++){sc.fillStyle=i%5?'rgba(17,17,14,.13)':'rgba(173,89,44,.25)';sc.fillRect(sr()*256,sr()*256,1+sr()*5,1+sr()*3);}
  const tex=(c:HTMLCanvasElement,color=true)=>{const t=new THREE.CanvasTexture(c);if(color)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;};
  const rockT=tex(rock),bump=tex(h,false),woodT=tex(wood),steelT=tex(steel);
  const floor=rockT.clone();floor.repeat.set(4,12);floor.needsUpdate=true;
  const floorBump=bump.clone();floorBump.repeat.set(4,12);floorBump.needsUpdate=true;
  const rockMat=new THREE.MeshStandardMaterial({map:rockT,bumpMap:bump,bumpScale:.22,roughness:.88,color:'#b9bcb7',side:THREE.DoubleSide});
  const floorMat=new THREE.MeshStandardMaterial({map:floor,bumpMap:floorBump,bumpScale:.19,roughness:.72,color:'#b3b6ae'});
  const timber=new THREE.MeshStandardMaterial({map:woodT,bumpMap:woodT,bumpScale:.055,roughness:.94,color:'#a59884'});
  const metal=new THREE.MeshStandardMaterial({map:steelT,bumpMap:steelT,bumpScale:.018,roughness:.72,metalness:.38,color:'#b8b5a9'});
  // Coal is not light-colored host rock: a separate dark, fractured material.
  const coalCanvas=canvas(256),cc=coalCanvas.getContext('2d')!,cr=seed(1448);
  cc.fillStyle='#181c1d';cc.fillRect(0,0,256,256);
  for(let i=0;i<18000;i++){const v=13+Math.floor(cr()*32);cc.fillStyle='rgba('+v+','+(v+3)+','+(v+5)+',.6)';cc.fillRect(cr()*256,cr()*256,1+cr()*4,1+cr()*2);}
  for(let i=0;i<200;i++){const x=cr()*256,y=cr()*256;cc.strokeStyle='rgba(110,122,125,.16)';cc.lineWidth=.5;cc.beginPath();cc.moveTo(x,y);cc.lineTo(x+cr()*24,y-cr()*12);cc.stroke();}
  const coalT=tex(coalCanvas);
  const coal=new THREE.MeshStandardMaterial({map:coalT,roughness:.69,metalness:.10,color:'#b2b9b8',flatShading:true});
  const rail=new THREE.MeshStandardMaterial({color:'#666b69',metalness:.58,roughness:.39,map:steelT});
  return {rockMat,floorMat,timber,metal,coal,rail};
 },[]);
}
type Materials=ReturnType<typeof useWorldMaterials>;
function Box({at=[0,0,0],size,mat,rotation=[0,0,0],shadow=true}:{at?:V;size:V;mat:THREE.Material;rotation?:V;shadow?:boolean}){
 return <mesh position={at} rotation={rotation} material={mat} castShadow={shadow} receiveShadow><boxGeometry args={size}/></mesh>;
}
function Tunnel({m}:{m:Materials}){
 const shell=useMemo(()=>{
  const seg=48,rings=86,positions:number[]=[],uv:number[]=[],indices:number[]=[],r=seed(107);
  for(let k=0;k<=rings;k++){
   const z=5-k*.515;
   for(let i=0;i<=seg;i++){
    const a=i/seg*Math.PI*2;
    const radius=1+.105*Math.sin(a*7+z*.85)+.095*Math.sin(a*13-z*.52)+.12*(r()-.5);
    const x=2.72*Math.cos(a)*radius,y=Math.max(-.20,1.41+1.93*Math.sin(a)*radius);
    positions.push(x,y,z);uv.push(i/seg*3,k/9);
   }
  }
  for(let k=0;k<rings;k++)for(let i=0;i<seg;i++){const a=k*(seg+1)+i,b=a+seg+1;indices.push(a,b,a+1,b,b+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
 },[]);
 return <group>
  <mesh geometry={shell} material={m.rockMat} receiveShadow/>
  <mesh position={[0,-.02,-16]} rotation={[-Math.PI/2,0,0]} material={m.floorMat} receiveShadow><planeGeometry args={[5.7,44]}/></mesh>
  {Array.from({length:13},(_,i)=>{const z=2-i*2.8;return <group key={i} position={[0,0,z]}>
    {[-1,1].map(s=><group key={s}><Box at={[s*2.02,1.28,0]} size={[.24,2.65,.29]} mat={m.timber} rotation={[0,0,s*.043]}/><Box at={[s*1.62,2.45,0]} size={[.18,.82,.21]} mat={m.timber} rotation={[0,0,s*.78]}/><Box at={[s*2.03,.28,0]} size={[.36,.24,.42]} mat={m.metal}/></group>)}
    <Box at={[0,2.66,0]} size={[4.34,.28,.32]} mat={m.timber}/>
   </group>;})}
  {[-.57,.57].map(x=><group key={x}>
   <Box at={[x,.075,-16]} size={[.13,.10,42]} mat={m.rail} shadow={false}/>
   <Box at={[x,.151,-16]} size={[.165,.055,42]} mat={m.rail} shadow={false}/>
  </group>)}
  {Array.from({length:58},(_,i)=><Box key={i} at={[0,.028,4-i*.71]} size={[1.89,.105,.22]} mat={m.timber} shadow={false}/>)}
  <Box at={[-2.19,1.94,-16]} size={[.07,.07,42]} mat={m.metal} shadow={false}/>
  <Box at={[-2.2,1.77,-16]} size={[.045,.045,42]} mat={m.metal} shadow={false}/>
 </group>;
}
function Rubble({m}:{m:Materials}){
 const ref=useRef<THREE.InstancedMesh>(null);
 useLayoutEffect(()=>{const mesh=ref.current;if(!mesh)return;const r=seed(440),o=new THREE.Object3D(),color=new THREE.Color();
 for(let i=0;i<300;i++){const side=i%2?1:-1;o.position.set(side*(1.2+r()*1.28),.02+r()*.15,4-r()*42);o.rotation.set(r()*6,r()*6,r()*6);const s=.06+Math.pow(r(),2)*.23;o.scale.set(s*(1+r()),s*(.4+r()),s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);color.setRGB(.64+r()*.28,.65+r()*.28,.64+r()*.28);mesh.setColorAt(i,color);}
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();
 },[]);
 return <instancedMesh ref={ref} args={[undefined,m.coal,300]} receiveShadow><icosahedronGeometry args={[1,0]}/></instancedMesh>;
}
function Cart({m,z}:{m:Materials;z:number}){
 const r=useMemo(()=>{const a=seed(56);return Array.from({length:64},()=>({x:(a()-.5)*1.10,z:(a()-.5)*1.60,y:1.14+a()*.20,s:.11+a()*.12,angle:a()*6}));},[]);
 return <group position={[0,0,z]}>
  <Box at={[0,.45,0]} size={[1.58,.16,2.18]} mat={m.metal}/>
  <Box at={[0,.60,0]} size={[1.40,.15,1.91]} mat={m.metal}/>
  {[-1,1].map(s=><group key={s}><Box at={[s*.68,.89,0]} size={[.095,.64,1.95]} mat={m.metal} rotation={[0,0,-s*.12]}/><Box at={[0,.89,s*.94]} size={[1.42,.64,.10]} mat={m.metal}/><Box at={[s*.72,1.22,0]} size={[.13,.09,2.03]} mat={m.metal}/><Box at={[0,1.22,s*.98]} size={[1.5,.09,.13]} mat={m.metal}/>
    {[-.75,0,.75].map(k=><Box key={k} at={[s*.735,.89,k]} size={[.095,.67,.08]} mat={m.metal}/>)}
    {[-.75,.75].map(k=><mesh key={k} position={[s*.60,.25,k]} rotation={[0,0,Math.PI/2]} material={m.metal} castShadow receiveShadow><cylinderGeometry args={[.25,.25,.19,24]}/></mesh>)}
   </group>)}
   {r.map((v,i)=><mesh key={i} material={m.coal} position={[v.x,v.y,v.z]} rotation={[v.angle,v.angle*.7,v.angle*1.2]} scale={[v.s*1.2,v.s*.75,v.s]} castShadow receiveShadow><icosahedronGeometry args={[1,0]}/></mesh>)}
 </group>;
}
function Lamp({z,index}:{z:number;index:number}){
 return <group position={[-1.76,2.34,z]}>
  <mesh><sphereGeometry args={[.095,12,10]}/><meshStandardMaterial color="#fbdab1" emissive="#ffc47e" emissiveIntensity={4}/></mesh>
  <mesh position={[0,.13,0]}><cylinderGeometry args={[.17,.21,.13,14]}/><meshStandardMaterial color="#393a32" roughness={.8} metalness={.55}/></mesh>
  <pointLight color="#ffd4a0" intensity={index===0?46:33} distance={8.5} decay={2}/>
  <mesh position={[.13,-.84,0]} rotation={[0,0,.14]}><coneGeometry args={[.67,1.75,24,1,true]}/><meshBasicMaterial color="#e9bb84" transparent opacity={.013} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending}/></mesh>
 </group>;
}
function Air({frame}:{frame:number}){
 const pts=useMemo(()=>{const r=seed(413);return Array.from({length:170},()=>({x:(r()-.5)*4.1,y:.35+r()*2.3,z:4-r()*40,phase:r()*6.28}));},[]);
 const geo=useMemo(()=>new THREE.BufferGeometry(),[]);
 const pos=useMemo(()=>new Float32Array(pts.length*3),[pts]);
 useLayoutEffect(()=>{for(let i=0;i<pts.length;i++){const p=pts[i];pos[i*3]=p.x+.09*Math.sin(frame*.016+p.phase);pos[i*3+1]=p.y+.06*Math.sin(frame*.01+p.phase);pos[i*3+2]=p.z+.08*Math.cos(frame*.012+p.phase);}if(!geo.getAttribute('position'))geo.setAttribute('position',new THREE.BufferAttribute(pos,3));else geo.attributes.position.needsUpdate=true;geo.computeBoundingSphere();},[frame,geo,pos,pts]);
 return <points geometry={geo}><pointsMaterial color="#e8c498" size={.022} sizeAttenuation transparent opacity={.32} depthWrite={false}/></points>;
}
function cameraAt(f:number):{pos:V;look:V;fov:number}{
 if(f<90){const t=smooth(f/89);return {pos:vec([.48,1.66,3.65],[.22,1.56,1.1],t),look:vec([0,1.26,-8.4],[0,1.28,-11],t),fov:54};}
 if(f<169){const t=smooth((f-90)/78);return {pos:vec(detailCamera.start as V,detailCamera.end as V,t),look:vec(detailCamera.targetStart as V,detailCamera.targetEnd as V,t),fov:detailCamera.fov};}
 const t=smooth((f-169)/125);return {pos:vec([-.92,1.30,-1.1],[-.74,1.42,-5.1],t),look:vec([.10,1.22,-17],[.18,1.25,-23],t),fov:56};
}
function Rig({frame}:{frame:number}){
 const camera=useThree(s=>s.camera) as THREE.PerspectiveCamera;
 const p=cameraAt(frame);
 useLayoutEffect(()=>{camera.position.set(p.pos[0]+.012*Math.sin(frame*.13),p.pos[1]+.008*Math.sin(frame*.095),p.pos[2]);camera.fov=p.fov;camera.lookAt(...p.look);camera.updateProjectionMatrix();camera.updateMatrixWorld();},[camera,frame]);
 return null;
}
function World({frame}:{frame:number}){
 const m=useWorldMaterials();
 // Authored positions describe a fictional set, not an actual mining site.
 const cartZ=frame<169?detailCamera.cartZ:-12.6-(frame-169)*.032;
 return <>
  <color attach="background" args={['#111719']}/><fogExp2 attach="fog" args={['#1e2628',.076]}/>
  <Rig frame={frame}/>
  <ambientLight intensity={.72} color="#b8c9c7"/>
  <directionalLight position={[1.4,3.1,5]} intensity={1.45} color="#c9dadd"/>
  <pointLight position={[.40,2.32,-6.35]} color="#e4bc90" intensity={17} distance={5.8}/>
  <spotLight position={[1.15,2.45,-3.1]} target-position={[0,1.10,-7.45]} color="#ffe1b3" angle={.68} penumbra={.72} intensity={56} distance={12} castShadow shadow-mapSize-width={512} shadow-mapSize-height={512} shadow-bias={-.0007}/>
  <Tunnel m={m}/><Rubble m={m}/><Cart m={m} z={cartZ}/><Cart m={m} z={-17.8}/>
  {[1,-4.6,-10.2,-15.8,-21.4,-27,-32.6].map((z,i)=><Lamp key={z} z={z} index={i}/>)}
  <PanemV9Worker frame={frame} x={-1.35} startZ={-4.5} speed={.72}/>
  <PanemV9Worker frame={frame} x={1.35} startZ={-16.4} speed={.66} phase={.32} variant={1} scale={.96}/>
  <Air frame={frame}/>
 </>;
}
function Finish(){
 const f=useCurrentFrame();
 return <AbsoluteFill style={{pointerEvents:'none'}}>
  <AbsoluteFill style={{background:'radial-gradient(ellipse at 49% 47%,transparent 36%,rgba(3,7,9,.43) 100%)'}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#080c0d8c,transparent 24%,transparent 75%,#080b0db5 100%)'}}/>
  <svg width="100%" height="100%" viewBox="0 0 720 1280" preserveAspectRatio="none"><defs><filter id="minegrain"><feTurbulence type="fractalNoise" baseFrequency=".83" numOctaves="2" seed={11+Math.floor(f/2)%19}/></filter></defs><rect width="720" height="1280" opacity=".035" filter="url(#minegrain)" style={{mixBlendMode:'soft-light'}}/></svg>
 </AbsoluteFill>;
}
export const mineDuration=plan.duration;
export const PanemV9Mine:FC<{voice?:boolean;sound?:boolean}>=({voice=true,sound=true})=>{
 const frame=useCurrentFrame(),{width,height}=useVideoConfig(),scale=width/720,files=new Set(getStaticFiles().map(a=>a.name)),cue=plan.cues.find(c=>c.from<=frame&&frame<c.to);
 const p=cameraAt(frame),titleOpacity=smooth(frame/10)*(1-smooth((frame-70)/20));
 return <AbsoluteFill style={{background:'#0c1011',overflow:'hidden'}}>
  <ThreeCanvas width={width} height={height} shadows camera={{position:p.pos,fov:p.fov,near:.03,far:70}} gl={{antialias:true}}><World frame={frame}/></ThreeCanvas>
  <Finish/>
  <div style={{position:'absolute',width:720,height:1280,transform:'scale('+scale+')',transformOrigin:'top left',color:'#e7dfcd',fontFamily:font,pointerEvents:'none'}}>
   <div style={{position:'absolute',left:46,top:65,opacity:titleOpacity,letterSpacing:3,fontSize:19,color:'#d2b68c'}}>DISTRITO 12</div>
   <div style={{position:'absolute',left:43,top:98,fontSize:68,lineHeight:1,fontWeight:900,letterSpacing:-1,opacity:titleOpacity,textShadow:'0 2px 16px #000'}}>Carbón</div>
   {cue&&<div style={{position:'absolute',left:44,right:44,top:1125,height:105,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontFamily:'Arial,sans-serif',fontSize:28,fontWeight:600,lineHeight:1.15,textShadow:'0 3px 6px #000,0 0 12px #000'}}>{cue.text}</div>}
   <div style={{position:'absolute',left:46,bottom:24,fontSize:14,letterSpacing:.8,color:'#b9b4a6'}}>RECREACIÓN 3D CONCEPTUAL</div>
  </div>
  {voice&&files.has(root+plan.audio)&&<Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>}
  {sound&&files.has(bed)&&<Audio src={staticFile(bed)} volume={.22}/>}
 </AbsoluteFill>;
};
