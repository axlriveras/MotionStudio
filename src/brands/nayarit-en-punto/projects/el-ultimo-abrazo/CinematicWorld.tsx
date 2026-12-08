import type {FC,ReactNode} from 'react';
import {useEffect,useLayoutEffect,useMemo,useState} from 'react';
import {AbsoluteFill,Easing,interpolate,staticFile,useCurrentFrame,useDelayRender,useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {ThreeStage} from '../../../../shared/cinematic/three';
import {CinematicGrade} from '../../../../shared/cinematic/motion';

export type WorldMode='vecinos'|'umbral'|'identidad'|'indicios'|'fiscalia';
type V=[number,number,number];
type Pose={at:V;look:V;fov:number};
const smooth=Easing.bezier(.65,0,.35,1);
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const tween=(t:number,a:number,b:number)=>interpolate(t,[a,b],[0,1],{easing:smooth,extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const vMix=(a:V,b:V,p:number):V=>[mix(a[0],b[0],p),mix(a[1],b[1],p),mix(a[2],b[2],p)];
const rng=(seed:number)=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const ASSET='brands/nayarit-en-punto/projects/el-ultimo-abrazo/models/observer-suit.glb';

const Camera:FC<{pose:Pose}>=({pose})=>{
 const {camera}=useThree();
 useLayoutEffect(()=>{camera.position.set(...pose.at);camera.lookAt(...pose.look);if(camera instanceof T.PerspectiveCamera){camera.fov=pose.fov;camera.near=.035;camera.far=45;camera.updateProjectionMatrix();}camera.updateMatrixWorld();},[camera,pose]);
 return null;
};

function surface(kind:'plaster'|'wood'|'concrete'|'paper'){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d')!;
 const r=rng(kind==='wood'?8901:kind==='paper'?124:2341);
 const image=g.createImageData(512,512);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const grain=(r()-.5)*22,cloud=5*Math.sin(x*.033+y*.016)+6*Math.sin(y*.018-x*.021)+3*Math.cos(x*.16+y*.083);
  const wood=kind==='wood'?9*Math.sin(y*.16+Math.sin(x*.028)*1.1)+5*Math.sin(y*.51+x*.004):0;
  const base=kind==='paper'?231:kind==='wood'?184:kind==='plaster'?204:176;
  const k=(y*512+x)*4;
  image.data[k]=base+grain+cloud+wood;
  image.data[k+1]=base+grain+cloud+wood-(kind==='wood'?15:kind==='paper'?7:0);
  image.data[k+2]=base+grain+cloud+wood-(kind==='wood'?29:kind==='paper'?15:0);
  image.data[k+3]=255;
 }
 g.putImageData(image,0,0);
 if(kind==='wood'){for(let i=0;i<82;i++){let y=r()*512;g.strokeStyle='rgba(67,43,29,'+(.025+r()*.05)+')';g.lineWidth=.5+r()*.9;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(160,y+6*Math.sin(i),350,y-5*Math.cos(i),512,y+3);g.stroke();}}
 else{for(let i=0;i<90;i++){const x=r()*512,y=r()*512,rad=3+r()*34;const stain=g.createRadialGradient(x,y,0,x,y,rad);stain.addColorStop(0,'rgba(49,42,32,.075)');stain.addColorStop(1,'rgba(49,42,32,0)');g.fillStyle=stain;g.fillRect(x-rad,y-rad,rad*2,rad*2);}}
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=4;return texture;
}
type Mats={wall:T.Texture;wood:T.Texture;floor:T.Texture;paper:T.Texture};
const useMats=()=>{
 const m=useMemo(()=>({wall:surface('plaster'),wood:surface('wood'),floor:surface('concrete'),paper:surface('paper')}),[]);
 useEffect(()=>()=>Object.values(m).forEach(t=>t.dispose()),[m]);return m;
};
const Box:FC<{at:V;size:V;color:string;map?:T.Texture;rotation?:V;rough?:number;metal?:number;shadow?:boolean}>=({at,size,color,map,rotation=[0,0,0],rough=.85,metal=0,shadow=true})=><mesh position={at} rotation={rotation} castShadow={shadow} receiveShadow>
 <boxGeometry args={size}/><meshStandardMaterial color={color} map={map} roughness={rough} metalness={metal}/>
</mesh>;
const Rod:FC<{a:V;b:V;radius?:number;color:string;metal?:number}>=({a,b,radius=.012,color,metal=0})=>{
 const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av),p=av.clone().lerp(bv,.5);
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());
 return <mesh position={p} quaternion={q} castShadow receiveShadow><cylinderGeometry args={[radius,radius,d.length(),12]}/><meshStandardMaterial color={color} roughness={.65} metalness={metal}/></mesh>;
};
const WarmPane:FC<{at:V;size:[number,number];color?:string;power?:number}>=({at,size,color='#f5d9a6',power=1.1})=><mesh position={at}><planeGeometry args={size}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={power} roughness={.85} side={T.DoubleSide}/></mesh>;
const WorldLight:FC<{color:string;density?:number}>=({color,density=.042})=><><color attach="background" args={[color]}/><fogExp2 attach="fog" args={[color,density]}/><hemisphereLight args={['#b0c4c9','#47392d',.65]}/></>;
const Dust:FC<{time:number;center:V;spread:V;count?:number}>=({time,center,spread,count=48})=>{
 const geometry=useMemo(()=>{const r=rng(674);const a=new Float32Array(count*3);for(let i=0;i<count;i++)for(let k=0;k<3;k++)a[i*3+k]=center[k]+(r()-.5)*spread[k];const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));return g;},[center[0],center[1],center[2],spread[0],spread[1],spread[2],count]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <points geometry={geometry} position={[Math.sin(time*.34)*.045,time*.012,0]}><pointsMaterial color="#dfc69e" size={.012} transparent opacity={.24} depthWrite={false} sizeAttenuation/></points>;
};

// Local, audited GLB. Load before the ThreeCanvas is mounted so no capture can
// race asynchronous model loading. Asset contains a humanoid skeleton, no clips.
const useObserver=()=>{
 const {delayRender,continueRender,cancelRender}=useDelayRender();
 const [handle]=useState(()=>delayRender('Load local CC0 observer model'));
 const [asset,setAsset]=useState<GLTF|null>(null);
 useEffect(()=>{let active=true;new GLTFLoader().load(staticFile(ASSET),g=>{if(active)setAsset(g);},undefined,e=>{if(active)cancelRender(e instanceof Error?e:new Error(String(e)));});return()=>{active=false;continueRender(handle);};},[handle,continueRender,cancelRender]);
 useEffect(()=>{if(asset)continueRender(handle);},[asset,handle,continueRender]);
 return asset;
};
const canonical=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
type Rig={root:T.Object3D;bones:Map<string,T.Bone>;rest:Map<T.Bone,T.Quaternion>;materials:T.Material[]};
function makeRig(asset:GLTF):Rig{
 const root=clone(asset.scene);root.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(root),height=Math.max(.1,bounds.max.y-bounds.min.y),scale=1.78/height;
 // Normalized model is a real 1.78m tall clothed figure, not primitive proxies.
 root.scale.multiplyScalar(scale);root.position.set(-(bounds.min.x+bounds.max.x)*.5*scale,-bounds.min.y*scale,-(bounds.min.z+bounds.max.z)*.5*scale);
 const bones=new Map<string,T.Bone>(),rest=new Map<T.Bone,T.Quaternion>(),materials:T.Material[]=[];
 root.traverse(o=>{
  if(o instanceof T.Bone){bones.set(canonical(o.name),o);rest.set(o,o.quaternion.clone());}
  if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const prepare=(m:T.Material)=>{const n=m.clone();if(n instanceof T.MeshStandardMaterial){n.roughness=.91;n.metalness=.015;if(/suit/i.test(n.name))n.color.set('#313b3d');else if(/white|tie/i.test(n.name))n.color.set('#66645b');else if(/skin/i.test(n.name))n.color.set('#967d62');}materials.push(n);return n;};o.material=Array.isArray(o.material)?o.material.map(prepare):prepare(o.material);}
 });
 return {root,bones,rest,materials};
}
// Aim a bone along an anatomically chosen world-space vector. Solve from its
// actual child joint positions instead of assuming FBX local bone axes.
function aim(r:Rig,boneName:string,childName:string,direction:T.Vector3){
 const b=r.bones.get(boneName),child=r.bones.get(childName);if(!b||!child||!b.parent)return;
 r.root.updateWorldMatrix(true,true);
 const from=child.getWorldPosition(new T.Vector3()).sub(b.getWorldPosition(new T.Vector3())).normalize();
 const delta=new T.Quaternion().setFromUnitVectors(from,direction.clone().normalize());
 const world=b.getWorldQuaternion(new T.Quaternion());
 const parent=b.parent.getWorldQuaternion(new T.Quaternion()).invert();
 b.quaternion.copy(parent.multiply(delta.multiply(world)));r.root.updateWorldMatrix(true,true);
}
const Observer:FC<{asset:GLTF;at:V;time:number;yaw?:number}>=({asset,at,time,yaw=Math.PI})=>{
 const rig=useMemo(()=>makeRig(asset),[asset]);
 useEffect(()=>()=>rig.materials.forEach(m=>m.dispose()),[rig]);
 const glance=.13*tween(time,.45,1.5)-.08*tween(time,2,3.1);
 useLayoutEffect(()=>{
  rig.rest.forEach((q,b)=>b.quaternion.copy(q));rig.root.updateWorldMatrix(true,true);
  const orientation=rig.root.getWorldQuaternion(new T.Quaternion());
  for(const side of ['l','r']){
   const sign=side==='l'?1:-1;
   aim(rig,'upperarm'+side,'lowerarm'+side,new T.Vector3(sign*.14,-.98,.035).applyQuaternion(orientation));
   aim(rig,'lowerarm'+side,'hand'+side,new T.Vector3(sign*.05,-.97,.19).applyQuaternion(orientation));
  }
  const head=rig.bones.get('head');if(head&&head.parent){
   const world=head.getWorldQuaternion(new T.Quaternion());const axis=new T.Vector3(0,1,0).applyQuaternion(orientation);
   const q=new T.Quaternion().setFromAxisAngle(axis,glance);head.quaternion.copy(head.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q.multiply(world)));
  }
  rig.root.updateWorldMatrix(true,true);
 },[rig,glance]);
 return <group position={at} rotation={[0,yaw+.025*Math.sin(time*.75),0]}><primitive object={rig.root}/></group>;
};

const WindowFrame:FC<{x:number;y:number;z:number;w:number;h:number;wood:T.Texture}>=({x,y,z,w,h,wood})=><group position={[x,y,z]}>
 {[-1,1].map(side=><Box key={'side'+side} at={[side*w/2,0,0]} size={[.095,h+.10,.16]} color="#4d4638" map={wood}/>)}
 {[-1,1].map(side=><Box key={'top'+side} at={[0,side*h/2,0]} size={[w+.10,.09,.16]} color="#4d4638" map={wood}/>)}
 <Box at={[0,0,.015]} size={[.055,h,.10]} color="#443f34" map={wood}/>
 <Box at={[0,.1,.015]} size={[w,.048,.10]} color="#443f34" map={wood}/>
 <Box at={[0,-h/2-.065,.08]} size={[w+.23,.10,.29]} color="#a59a82" map={wood}/>
</group>;
const Curtain:FC<{at:V;w:number;h:number;time:number;side:number}>=({at,w,h,time,side})=>{
 const geo=useMemo(()=>{
  const geo=new T.PlaneGeometry(w,h,24,28),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const u=(p.getX(i)/w+.5),v=(p.getY(i)/h+.5);const fold=Math.sin(u*Math.PI*8)*(.035+.018*(1-v));p.setZ(i,fold);p.setX(i,p.getX(i)+side*.055*(1-v)*(1-v));}geo.computeVertexNormals();return geo;
 },[w,h,side]);useEffect(()=>()=>geo.dispose(),[geo]);
 return <mesh position={[at[0]+.012*Math.sin(time*.8+side),at[1],at[2]]} geometry={geo} castShadow receiveShadow><meshStandardMaterial color="#c7b18d" roughness={.98} side={T.DoubleSide}/></mesh>;
};
const Exterior:FC<{time:number;asset:GLTF|null}>=({time,asset})=>{
 const m=useMats(),p=tween(time,0,6);
 return <>
 <WorldLight color="#162324" density={.045}/>
 <Camera pose={{at:vMix([-1.05,1.67,4.7],[-.56,1.57,3.70],p),look:[.17,1.55,-2.90],fov:37}}/>
 <directionalLight position={[-4,5,3]} color="#8daab2" intensity={1.25}/>
 <pointLight position={[.12,1.92,-3.86]} color="#ffcb87" intensity={17} distance={5} decay={2}/>
 <pointLight position={[-2.1,2.7,.5]} color="#d6a766" intensity={12} distance={8} decay={2}/>
 <Box at={[0,-.105,0]} size={[15,.2,16]} color="#545b57" map={m.floor} rough={.61}/>
 <Box at={[0,.035,-2.30]} size={[11,.12,1.15]} color="#85847b" map={m.floor}/>
 <Box at={[0,.115,-2.60]} size={[11,.11,.58]} color="#6f756b" map={m.floor}/>
 {/* Facade opening is physically modeled; no plane covering the window. */}
 <Box at={[-2.00,1.55,-3]} size={[2.58,3.1,.30]} color="#8c8d7f" map={m.wall}/>
 <Box at={[2.12,1.55,-3]} size={[2.63,3.1,.30]} color="#8c8d7f" map={m.wall}/>
 <Box at={[.05,.45,-3]} size={[1.63,.9,.30]} color="#8c8d7f" map={m.wall}/>
 <Box at={[.05,2.62,-3]} size={[1.63,.96,.30]} color="#8c8d7f" map={m.wall}/>
 <Box at={[0,3.10,-3.08]} size={[6.7,.15,.65]} color="#545c55" map={m.floor}/>
 <Box at={[0,1.54,-5.22]} size={[6.5,3.1,.15]} color="#927657" map={m.wall}/>
 <Box at={[-1.08,1.55,-4.03]} size={[.14,3.1,2.18]} color="#666c60" map={m.wall}/>
 <Box at={[1.17,1.55,-4.03]} size={[.14,3.1,2.18]} color="#666c60" map={m.wall}/>
 <Box at={[0,-.07,-4.10]} size={[3,.14,2.45]} color="#615641" map={m.wood}/>
 <WarmPane at={[.10,1.57,-5.08]} size={[1.55,1.85]} color="#d6ad76" power={.68}/>
 <WindowFrame x={.05} y={1.52} z={-2.81} w={1.58} h={1.24} wood={m.wood}/>
 <Curtain at={[-.51,1.52,-3.22]} w={.42} h={1.31} time={time} side={-1}/>
 <Curtain at={[.62,1.52,-3.22]} w={.41} h={1.31} time={time} side={1}/>
 {asset&&<Observer asset={asset} at={[.25,.01,-4.20]} time={time*.7} yaw={Math.PI+.45}/>}
 <mesh position={[.05,1.52,-2.72]}><planeGeometry args={[1.47,1.14]}/><meshPhysicalMaterial color="#91a6a7" roughness={.30} metalness={.12} transparent opacity={.10} depthWrite={false}/></mesh>
 {/* Drainage line, concrete base, foreground architectural edge. */}
 <Box at={[-1.33,.28,-2.80]} size={[.035,.56,.045]} color="#505b55" metal={.28}/>
 <Box at={[2.85,1.15,-2.72]} size={[.12,2.3,.15]} color="#55584e" map={m.wall}/>
 <Box at={[-1.69,.90,1.35]} size={[.18,1.8,.23]} color="#2f3b39" map={m.wall}/>
 <Box at={[-1.47,.88,1.35]} size={[.06,1.75,.12]} color="#303a35" rough={.75}/>
 <Dust center={[.12,1.5,-3.2]} spread={[1.25,1.6,.5]} time={time} count={32}/>
 </>;
};
const DoorTrim:FC<{z:number;wood:T.Texture;w?:number;h?:number}>=({z,wood,w=1.14,h=2.16})=><group position={[0,0,z]}>
 <Box at={[-w/2,h/2,0]} size={[.12,h+.1,.18]} color="#8a765c" map={wood}/>
 <Box at={[w/2,h/2,0]} size={[.12,h+.1,.18]} color="#8a765c" map={wood}/>
 <Box at={[0,h+.02,0]} size={[w+.22,.14,.18]} color="#8a765c" map={wood}/>
</group>;
const Hall:FC<{time:number;asset:GLTF|null}>=({time,asset})=>{
 const m=useMats(),p=tween(time,0,3.1);
 return <>
 <WorldLight color="#111b1d" density={.055}/>
 <Camera pose={{at:vMix([-.58,1.56,3.9],[-.28,1.53,2.95],p),look:[.22,1.38,-3.75],fov:41}}/>
 <pointLight position={[.30,2.27,-5.50]} intensity={29} color="#f0bc78" distance={9} decay={2}/>
 <spotLight position={[-.70,2.60,2.8]} angle={.60} penumbra={.86} intensity={18} color="#99bcc4" distance={13} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0004}/>
 <Box at={[0,-.08,-1.5]} size={[3.25,.16,13]} color="#74796d" map={m.floor} rough={.72}/>
 <Box at={[-1.62,1.46,-1.5]} size={[.19,2.92,13]} color="#a3a598" map={m.wall}/>
 <Box at={[1.62,1.46,-1.5]} size={[.19,2.92,13]} color="#8b968b" map={m.wall}/>
 <Box at={[0,2.94,-1.5]} size={[3.25,.15,13]} color="#5b665f" map={m.wall}/>
 {[-1,1].map(s=><group key={s}>
  <Box at={[s*1.49,.08,-1.5]} size={[.065,.16,13]} color="#716c57" map={m.wood}/>
  <Box at={[s*1.49,2.81,-1.5]} size={[.065,.08,13]} color="#6f7469"/>
 </group>)}
 <Box at={[-1.09,1.47,-4.62]} size={[.89,2.94,.20]} color="#959987" map={m.wall}/>
 <Box at={[1.09,1.47,-4.62]} size={[.89,2.94,.20]} color="#959987" map={m.wall}/>
 <Box at={[0,2.58,-4.62]} size={[1.30,.72,.20]} color="#959987" map={m.wall}/>
 <DoorTrim z={-4.48} wood={m.wood}/>
 <Box at={[0,1.46,-7.00]} size={[3.2,2.92,.16]} color="#b09a71" map={m.wall}/>
 <WarmPane at={[.05,1.75,-6.90]} size={[1.06,1.45]} color="#dab17b" power={.56}/>
 <group position={[.56,0,-4.68]} rotation={[0,-.54,0]}>
  <Box at={[.47,1.04,0]} size={[.94,2.08,.071]} color="#7b6750" map={m.wood}/>
  {[.55,1.49].map(y=><Box key={y} at={[.47,y,.04]} size={[.75,.68,.035]} color="#8e785b" map={m.wood}/>)}
  <mesh position={[.09,1.03,.065]} rotation={[Math.PI/2,0,0]}><sphereGeometry args={[.037,16,12]}/><meshStandardMaterial color="#9a8862" metalness={.63} roughness={.42}/></mesh>
 </group>
 <group position={[-1.45,1.43,-1.48]} rotation={[0,Math.PI/2,0]}>
  <Box at={[0,0,0]} size={[.53,.75,.04]} color="#4d5144" map={m.wood}/>
  <Box at={[0,0,.025]} size={[.43,.65,.025]} color="#bbb19b" map={m.paper}/>
  <Box at={[0,0,.041]} size={[.32,.46,.008]} color="#6b7d73" map={m.wall}/>
 </group>
 {asset&&<Observer asset={asset} at={[.42,.01,-.77]} time={time} yaw={Math.PI-.07}/>}
 <Dust center={[0,1.34,-3.8]} spread={[1.4,2.0,2.3]} time={time} count={44}/>
 </>;
};
type Doc='cover'|'jurgen'|'brigitte'|'notes';
function printTexture(kind:Doc){
 const c=document.createElement('canvas');c.width=768;c.height=1080;const g=c.getContext('2d')!,r=rng(423+kind.length);
 g.fillStyle='#e7dcc4';g.fillRect(0,0,768,1080);
 for(let i=0;i<26000;i++){const a=r();g.fillStyle=a<.55?'rgba(77,65,43,.045)':'rgba(255,255,255,.16)';g.fillRect(r()*768,r()*1080,.6+r()*1.9,.6+r()*1.5);}
 const rule=(y:number,color='#877d66')=>{g.fillStyle=color;g.fillRect(66,y,636,2);};
 g.fillStyle='#49483e';g.font='bold 25px monospace';g.fillText('NAYARIT EN PUNTO  /  EXP. 001',66,78);rule(105);
 g.fillStyle='#9a3c32';g.font='bold 24px monospace';
 if(kind==='cover'){g.fillText('ARCHIVO EDITORIAL',66,166);g.fillStyle='#272b29';g.font='bold 77px Georgia';g.fillText('El último',66,285);g.fillText('abrazo',66,374);g.fillStyle='#756b59';g.font='29px monospace';g.fillText('TEPIC, NAYARIT',66,457);g.fillText('04 / 11 / 2026',66,505);rule(559);g.font='26px Arial';g.fillText('Resumen de información pública.',66,623);g.fillText('No es un documento oficial.',66,663);}
 else if(kind==='jurgen'||kind==='brigitte'){g.fillText('IDENTIDAD REPORTADA',66,166);g.fillStyle='#282a27';g.font='bold 86px Georgia';g.fillText(kind==='jurgen'?'Jürgen':'Brigitte',66,301);g.fillStyle='#a23d31';g.font='bold 103px Arial';g.fillText(kind==='jurgen'?'70':'64',66,436);g.fillStyle='#5b574d';g.font='bold 28px monospace';g.fillText('AÑOS',66,482);rule(542);g.font='33px Arial';g.fillText('Origen alemán',66,618);g.font='25px monospace';g.fillText('La Jornada · 5 nov 2026',66,744);}
 else{g.fillText('DATOS REPORTADOS',66,166);g.fillStyle='#35372f';g.font='bold 43px Georgia';g.fillText('Investigación abierta',66,255);rule(300);g.font='28px Arial';g.fillText('Información de fuentes públicas.',66,366);g.fillText('Sin una resolución pública',66,418);g.fillText('definitiva en la revisión editorial.',66,460);}
 rule(950);g.fillStyle='#796c58';g.font='21px monospace';g.fillText('FICHA EDITORIAL · NO FACSIMIL',66,994);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return tx;
}
const Paper:FC<{at:V;w?:number;h?:number;angle?:number;texture:T.Texture}>=({at,w=.35,h=.49,angle=0,texture})=><group position={at} rotation={[0,angle,0]}>
 <Box at={[0,-.0015,0]} size={[w,.003,h]} color="#c5bca7" shadow/>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,.001,0]} receiveShadow><planeGeometry args={[w,h]}/><meshStandardMaterial map={texture} roughness={.92} side={T.DoubleSide}/></mesh>
</group>;
const DeskLamp:FC=()=> <group position={[-.56,.82,-.36]}>
 <mesh position={[0,.023,0]} castShadow receiveShadow><cylinderGeometry args={[.15,.16,.045,32]}/><meshStandardMaterial color="#333a37" metalness={.46} roughness={.50}/></mesh>
 <Rod a={[0,.04,0]} b={[0,.48,0]} radius={.018} color="#4f554b" metal={.56}/>
 <Rod a={[0,.48,0]} b={[.28,.54,.03]} radius={.018} color="#4f554b" metal={.56}/>
 <group position={[.29,.52,.03]} rotation={[0,0,-.22]}>
  <mesh castShadow><cylinderGeometry args={[.085,.20,.15,32,1,true]}/><meshStandardMaterial color="#2c3532" roughness={.62} metalness={.32} side={T.DoubleSide}/></mesh>
  <mesh position={[0,-.08,0]} rotation={[Math.PI/2,0,0]}><ringGeometry args={[.14,.20,32]}/><meshStandardMaterial color="#b29d73" roughness={.62} side={T.DoubleSide}/></mesh>
  <mesh position={[0,-.065,0]}><sphereGeometry args={[.052,20,16]}/><meshStandardMaterial color="#ffdb9f" emissive="#ffce91" emissiveIntensity={2.1}/></mesh>
 </group>
 </group>;
const Desk:FC<{time:number;mode:'archive'|'identity'}>=({time,mode})=>{
 const m=useMats(),tex=useMemo(()=>({cover:printTexture('cover'),jurgen:printTexture('jurgen'),brigitte:printTexture('brigitte'),notes:printTexture('notes')}),[]);
 useEffect(()=>()=>Object.values(tex).forEach(t=>t.dispose()),[tex]);
 let pose:Pose;
 if(mode==='archive'){
  const p=tween(time,0,3);pose={at:vMix([.03,2.57,1.13],[-.04,2.44,1.03],p),look:[-.045,.83,.19],fov:41};
 }else{
  const first=time<2.7,second=time<5.4,p=tween(time,first?0:second?2.7:5.4,first?2.7:second?5.4:8);
  pose=first?{at:vMix([-.33,2.24,.92],[-.30,2.06,.81],p),look:[-.29,.82,.17],fov:38}:second?{at:vMix([.31,2.24,.87],[.28,2.06,.76],p),look:[.27,.82,.12],fov:38}:{at:vMix([.015,3.60,1.50],[.015,3.34,1.36],p),look:[0,.82,.25],fov:42};
 }
 const page=tween(time,.28,1.7);
 return <>
 <WorldLight color="#172022" density={.015}/>
 <Camera pose={pose}/>
 <pointLight position={[-.27,1.40,-.33]} color="#ffdaa4" intensity={2.5} distance={5} decay={2}/>
 <spotLight position={[.25,2.6,1.4]} angle={.69} penumbra={.85} intensity={5.2} color="#b0ccd0" distance={8} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0003}/>
 <Box at={[0,.75,0]} size={[1.80,.13,1.45]} color="#735b46" map={m.wood} rough={.85}/>
 <Box at={[0,.36,-.57]} size={[1.73,.65,.06]} color="#635443" map={m.wood}/>
 <Box at={[0,-.08,0]} size={[8,.16,8]} color="#4f5853" map={m.floor}/>
 <Box at={[0,1.55,-.87]} size={[8,3.1,.15]} color="#6b7367" map={m.wall}/>
 <DeskLamp/>
 <group position={[.64,.818,-.40]} rotation={[0,.24,0]}>
  <Box at={[0,0,0]} size={[.25,.045,.35]} color="#77785f"/>
  <Box at={[0,.027,0]} size={[.237,.011,.333]} color="#c4b99d" map={m.paper}/>
  <Box at={[0,.035,0]} size={[.25,.012,.35]} color="#555b4c"/>
 </group>
 <Rod a={[.52,.831,.28]} b={[.77,.831,.17]} radius={.009} color="#293332" metal={.37}/>
 <mesh position={[-.65,.876,.27]} castShadow receiveShadow><cylinderGeometry args={[.065,.055,.12,28]}/><meshStandardMaterial color="#b4ab90" roughness={.71}/></mesh>
 <mesh position={[-.65,.937,.27]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.058,28]}/><meshStandardMaterial color="#30251b" roughness={.87}/></mesh>
 {mode==='archive'?<group position={[.02,.823,-.02]} rotation={[0,-.08,0]}>
  <Box at={[0,.001,0]} size={[.60,.012,.64]} color="#a18a62" map={m.paper}/>
  <Paper at={[.095,.011,.0]} w={.35} h={.49} texture={tex.notes}/>
  <group position={[-.085,.017,0]} rotation={[0,0,Math.PI*page]}>
   <Paper at={[.175,0,0]} w={.35} h={.49} texture={tex.cover}/>
  </group>
  <Box at={[-.09,.012,0]} size={[.012,.008,.52]} color="#746344"/>
 </group>:<>
  <group position={[-.29,.822,.0]} rotation={[0,.115,0]}>
   <Box at={[0,.0,0]} size={[.40,.009,.54]} color="#a89470"/>
   <Paper at={[0,.01,0]} texture={tex.jurgen}/>
  </group>
  <group position={[.27,.822,-.05]} rotation={[0,-.10,0]}>
   <Box at={[0,.0,0]} size={[.40,.009,.54]} color="#a89470"/>
   <Paper at={[0,.01,0]} texture={tex.brigitte}/>
  </group>
  <group position={[.02,.818,-.42]} rotation={[0,.17,0]}><Box at={[0,0,0]} size={[.39,.013,.22]} color="#b6a788" map={m.paper}/></group>
 </>}
 </>;
};
// Additional editorial inserts. Objects and interiors are original, symbolic
// staging only; no assertion that any individual object was at the real home.
const Envelope:FC<{at:V;w?:number;h?:number;angle?:number;map:T.Texture}>=({at,w=.49,h=.28,angle=-.13,map})=><group position={at} rotation={[0,angle,0]}>
 <Box at={[0,0,0]} size={[w,.009,h]} color="#bca98a" map={map}/>
 <Box at={[0,.006,0]} size={[w-.009,.003,h-.009]} color="#d1c3a5" map={map}/>
 <mesh position={[0,.009,.005]} rotation={[-Math.PI/2,0,0]} receiveShadow>
  <shapeGeometry args={[new T.Shape([new T.Vector2(-w*.48,-h*.46),new T.Vector2(w*.48,-h*.46),new T.Vector2(0,h*.13)])]}/>
  <meshStandardMaterial color="#c2b192" map={map} roughness={.96} side={T.DoubleSide}/>
 </mesh>
 <Rod a={[-w*.48,.011,h*.47]} b={[0,.011,-h*.13]} radius={.0007} color="#a08f72"/>
 <Rod a={[w*.48,.011,h*.47]} b={[0,.011,-h*.13]} radius={.0007} color="#a08f72"/>
 <Box at={[.075,.013,-.055]} size={[.087,.0016,.028]} color="#ddd2ba" map={map}/>
 </group>;
const Glasses:FC<{at:V;angle?:number}>=({at,angle=.35})=><group position={at} rotation={[0,angle,0]}>
 {[-1,1].map(side=><group key={side} position={[side*.040,.013,0]}>
  <mesh rotation={[-Math.PI/2,0,0]} scale={[1,.77,1]} castShadow>
   <torusGeometry args={[.034,.0031,12,40]}/><meshStandardMaterial color="#302923" metalness={.47} roughness={.36}/>
  </mesh>
  <mesh rotation={[-Math.PI/2,0,0]} scale={[1,.77,1]}>
   <circleGeometry args={[.030,40]}/><meshPhysicalMaterial color="#d8e4da" transparent opacity={.12} roughness={.22} metalness={.08} depthWrite={false} side={T.DoubleSide}/>
  </mesh>
  <Rod a={[side*.034,.014,0]} b={[side*.037,.009,.089]} radius={.0026} color="#4c3d2e" metal={.42}/>
  <Rod a={[side*.037,.009,.089]} b={[side*.020,.008,.105]} radius={.0029} color="#392e27"/>
 </group>)}
 <Rod a={[-.008,.016,.001]} b={[.008,.016,.001]} radius={.0025} color="#574938" metal={.56}/>
 </group>;
const Notebook:FC<{at:V;angle?:number;map:T.Texture}>=({at,angle=.17,map})=><group position={at} rotation={[0,angle,0]}>
 <Box at={[0,0,0]} size={[.26,.013,.36]} color="#354746" map={map}/>
 <Box at={[0,.018,0]} size={[.24,.027,.346]} color="#c2b59a" map={map}/>
 <Box at={[0,.038,0]} size={[.26,.012,.36]} color="#45514c" map={map}/>
 <Box at={[-.12,.018,0]} size={[.018,.045,.36]} color="#263737"/>
 <Box at={[.085,.046,0]} size={[.014,.002,.35]} color="#73786b"/>
 {Array.from({length:5},(_,k)=><Box key={k} at={[0,.009+.005*k,.174]} size={[.23,.0009,.001]} color="#a5987c" shadow={false}/>)}
 </group>;
const Possessions:FC<{time:number}>=({time})=>{
 const m=useMats(),p=tween(time,0,4.6);
 return <>
  <WorldLight color="#142023" density={.023}/>
  <Camera pose={{at:vMix([.39,1.74,1.11],[.18,1.60,.91],p),look:[-.12,.84,.13],fov:39}}/>
  <directionalLight position={[-2,3,-.3]} color="#a6b7bd" intensity={.58}/>
  <pointLight position={[-.43,1.42,-.27]} color="#e9c38c" intensity={2.4} distance={6} decay={2}/>
  <spotLight position={[.4,2.4,1.1]} intensity={5.1} angle={.72} penumbra={.86} color="#c5d4d2" distance={7} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.00035}/>
  <Box at={[0,.75,0]} size={[2.12,.14,1.62]} color="#66513f" map={m.wood} rough={.82}/>
  <Box at={[0,-.09,0]} size={[8,.17,8]} color="#4e5a56" map={m.floor}/>
  <Box at={[0,1.5,-1.16]} size={[8,3,.18]} color="#58655d" map={m.wall}/>
  <Box at={[-.63,.43,-.47]} size={[.10,.65,.12]} color="#514b3e" map={m.wood}/>
  <DeskLamp/>
  <group position={[-.16,.83,.01]} rotation={[0,-.17,0]}>
   <Box at={[0,0,0]} size={[.53,.009,.36]} color="#8f7858" map={m.paper}/>
   <Box at={[.018,.006,-.004]} size={[.48,.004,.324]} color="#d3c4a7" map={m.paper}/>
   <Box at={[.013,.011,.006]} size={[.47,.004,.315]} color="#e0d4ba" map={m.paper}/>
  </group>
  <Envelope at={[-.12,.852,.075]} w={.48} h={.265} angle={-.20} map={m.paper}/>
  <Notebook at={[.34,.829,-.09]} map={m.wood} angle={.14}/>
  <Glasses at={[.095,.83,.33]} angle={.35}/>
  <Rod a={[-.40,.84,.27]} b={[-.31,.84,.09]} radius={.006} color="#242e2f" metal={.31}/>
  <Dust time={time} center={[-.23,1.12,-.15]} spread={[.65,.51,.52]} count={26}/>
 </>;
};
const DoorStudy:FC<{time:number}>=({time})=>{
 const m=useMats(),p=tween(time,0,5.4);
 return <>
  <WorldLight color="#142021" density={.032}/>
  <Camera pose={{at:vMix([.86,1.35,1.94],[.69,1.30,1.58],p),look:[.39,1.12,-.08],fov:37}}/>
  <spotLight position={[-1.08,2.12,1.1]} angle={.76} penumbra={.8} color="#e1b886" intensity={10} distance={6} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0004}/>
  <pointLight position={[1.05,1.56,.66]} color="#90aeb1" intensity={1.7} distance={4} decay={2}/>
  <Box at={[-1.15,1.47,-.34]} size={[1.29,2.94,.26]} color="#7b8074" map={m.wall}/>
  <Box at={[1.15,1.47,-.34]} size={[1.29,2.94,.26]} color="#6a756b" map={m.wall}/>
  <Box at={[0,2.65,-.34]} size={[1.02,.56,.26]} color="#788074" map={m.wall}/>
  <Box at={[0,-.09,.25]} size={[5,.17,5]} color="#576259" map={m.floor}/>
  <Box at={[0,1.095,-.19]} size={[.98,2.19,.085]} color="#66503c" map={m.wood} rough={.84}/>
  {[-1,1].map(side=><Box key={side} at={[side*.54,1.115,-.095]} size={[.12,2.30,.12]} color="#80674e" map={m.wood}/>)}
  <Box at={[0,2.27,-.095]} size={[1.20,.13,.12]} color="#80674e" map={m.wood}/>
  {[.59,1.59].map(y=><group key={y} position={[-.055,y,-.135]}>
   <Box at={[0,0,0]} size={[.72,.79,.012]} color="#8d7153" map={m.wood}/>
   <Box at={[0,0,.009]} size={[.64,.71,.008]} color="#705741" map={m.wood}/>
  </group>)}
  <mesh position={[.355,1.045,-.105]} rotation={[Math.PI/2,0,0]} receiveShadow castShadow><cylinderGeometry args={[.062,.062,.014,32]}/><meshStandardMaterial color="#877654" roughness={.58} metalness={.66}/></mesh>
  <Rod a={[.355,1.045,-.095]} b={[.355,1.045,-.036]} radius={.018} color="#98845b" metal={.68}/>
  <mesh position={[.355,1.045,-.021]} scale={[1,1,.87]} castShadow receiveShadow><sphereGeometry args={[.042,28,20]}/><meshStandardMaterial color="#b39b69" metalness={.64} roughness={.43}/></mesh>
  <Box at={[.694,1.47,.30]} size={[.06,2.94,.09]} color="#37433e" map={m.wood}/>
  <Dust time={time} center={[.03,1.52,.12]} spread={[.75,1.55,.39]} count={28}/>
 </>;
};
function labelTexture(text:string,accent=false){
 const canvas=document.createElement('canvas');canvas.width=160;canvas.height=320;
 const g=canvas.getContext('2d')!;g.fillStyle=accent?'#d4b998':'#b9b7a2';g.fillRect(0,0,160,320);
 g.strokeStyle='#786e58';g.lineWidth=2;g.strokeRect(7,7,146,306);
 g.fillStyle='#5a5547';g.font='bold 19px monospace';g.textAlign='center';g.fillText('ARCHIVO',80,43);
 g.fillStyle=accent?'#9c3c34':'#514d42';g.font='bold 33px Arial';g.fillText(text,80,128);
 g.fillStyle='#625d50';g.font='bold 21px monospace';g.fillText('2026',80,180);
 g.fillRect(23,208,114,2);g.font='15px monospace';g.fillText('EDITORIAL',80,236);
 const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;return tx;
}
const Binder:FC<{at:V;width:number;height:number;depth:number;color:string;label:T.Texture;paper:T.Texture;angle?:number}>=({at,width,height,depth,color,label,paper,angle=0})=><group position={at} rotation={[0,0,angle]}>
 <Box at={[0,0,0]} size={[width,height,depth]} color={color}/>
 <Box at={[0,0,-.012]} size={[width*.76,height-.026,depth-.022]} color="#c0b398" map={paper}/>
 <Box at={[0,0,depth/2+.002]} size={[width,height,.009]} color={color}/>
 <mesh position={[0,height*.15,depth/2+.008]}><planeGeometry args={[width*.77,height*.47]}/><meshStandardMaterial map={label} roughness={.94}/></mesh>
 <mesh position={[0,-height*.32,depth/2+.01]}><ringGeometry args={[.012,.019,24]}/><meshStandardMaterial color="#a69e86" roughness={.50} metalness={.43} side={T.DoubleSide}/></mesh>
 <mesh position={[0,-height*.32,depth/2+.007]}><circleGeometry args={[.0115,24]}/><meshStandardMaterial color="#111a1a" roughness={.9}/></mesh>
 </group>;
const ArchiveShelf:FC<{time:number}>=({time})=>{
 const m=useMats(),p=tween(time,0,3.45);
 const labels=useMemo(()=>['SEP','OCT','NOV','DIC'].map((s,i)=>labelTexture(s,i===2)),[]);
 useEffect(()=>()=>labels.forEach(t=>t.dispose()),[labels]);
 const colors=['#526158','#65634d','#4b5654','#5c5b50','#75634c','#743f37','#5c665e','#495651','#696449'];
 return <>
  <WorldLight color="#162122" density={.035}/>
  <Camera pose={{at:vMix([-.62,1.75,2.25],[-.21,1.64,1.79],p),look:[.26,1.47,-.24],fov:38}}/>
  <pointLight position={[-.74,2.35,.35]} color="#e9c891" intensity={7} distance={6} decay={2}/>
  <spotLight position={[.9,2.4,1.6]} angle={.68} penumbra={.88} intensity={6} color="#9bb5b5" distance={7} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0003}/>
  <Box at={[0,1.48,-.92]} size={[7,3,.15]} color="#657166" map={m.wall}/>
  <Box at={[0,1.40,-.61]} size={[2.26,2.70,.09]} color="#5c4f3e" map={m.wood}/>
  {[-1,1].map(s=><Box key={s} at={[s*1.15,1.40,-.32]} size={[.075,2.70,.58]} color="#746048" map={m.wood}/>)}
  {[.10,.79,1.48,2.17,2.74].map(y=><Box key={y} at={[0,y,-.31]} size={[2.31,.065,.61]} color="#877056" map={m.wood}/>)}
  {[0,1,2].map(row=><group key={row}>{Array.from({length:13},(_,j)=>{
   const width=.118+.013*((j+row)%3),height=.52+.024*((j+2*row)%3);
   return <Binder key={j} at={[-.99+j*.164,.145+.69*row+height/2,-.28+(j===7&&row===1?.095:0)]} width={width} height={height} depth={.32} color={colors[(j+row*3)%colors.length]} label={labels[j===7&&row===1?2:(j+row)%4]} paper={m.paper} angle={(j===0||j===12)?(j===0?.035:-.035):0}/>;
  })}</group>)}
  <group position={[.40,2.26,-.37]}>
   {[0,1,2].map(k=><Box key={k} at={[0,k*.075,0]} size={[.48,.065,.36]} color={colors[k+1]} map={m.wood} rotation={[0,(k-1)*.035,0]}/>)}
  </group>
  <Box at={[0,-.09,0]} size={[8,.17,8]} color="#4b554e" map={m.floor}/>
  <Dust time={time} center={[.18,1.69,.07]} spread={[1.5,1.35,.6]} count={31}/>
 </>;
};
function advanceTexture(){
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1400;const g=canvas.getContext('2d')!,r=rng(2948);
 g.fillStyle='#e5d9bf';g.fillRect(0,0,1000,1400);
 for(let i=0;i<19000;i++){g.fillStyle=i%3===0?'rgba(255,255,255,.14)':'rgba(57,50,38,.07)';g.fillRect(r()*1000,r()*1400,.7+r()*2,.7+r()*2);}
 g.fillStyle='#544b3d';g.font='bold 28px monospace';g.fillText('NAYARIT EN PUNTO / EXP. 001',84,101);
 g.fillStyle='#93836a';g.fillRect(84,132,832,3);
 g.fillStyle='#a33e33';g.font='bold 35px monospace';g.fillText('AVANCE REPORTADO',84,235);
 g.fillStyle='#282b26';g.font='bold 98px Georgia';g.fillText('9 de',80,362);g.fillText('noviembre',80,472);
 g.fillStyle='#8d4a38';g.font='bold 51px Arial';g.fillText('2026',84,555);g.fillRect(84,596,832,5);
 g.fillStyle='#292f2b';g.font='bold 54px Georgia';g.fillText('Fiscalía de Nayarit',84,717);
 g.fillStyle='#5b5547';g.font='36px Arial';g.fillText('Información difundida',84,824);g.fillText('en reportes de prensa.',84,876);
 g.font='bold 29px monospace';g.fillText('FUENTE: REPORTEROS MX',84,1030);
 g.fillStyle='#a09176';g.fillRect(84,1160,832,3);
 g.fillStyle='#625744';g.font='25px monospace';g.fillText('FICHA EDITORIAL / NO FACSIMIL',84,1221);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
const AdvanceCard:FC<{time:number}>=({time})=>{
 const m=useMats(),tex=useMemo(advanceTexture,[]),p=tween(time,0,3.55);
 useEffect(()=>()=>tex.dispose(),[tex]);
 return <>
  <WorldLight color="#152021" density={.017}/>
  <Camera pose={{at:vMix([.08,1.53,2.16],[-.03,1.50,1.93],p),look:[0,1.16,-.24],fov:42}}/>
  <pointLight position={[-.63,1.96,.38]} color="#f2cf9b" intensity={2.5} distance={5} decay={2}/>
  <directionalLight position={[2,3,2]} intensity={.52} color="#bed2d0"/>
  <spotLight position={[.4,2.33,1.25]} intensity={3.7} color="#d9d5c1" angle={.58} penumbra={.8} distance={6} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0003}/>
  <Box at={[0,.75,0]} size={[2.25,.14,1.55]} color="#65503f" map={m.wood}/>
  <Box at={[0,1.5,-.89]} size={[6,3,.16]} color="#4f5c54" map={m.wall}/>
  <group position={[0,1.28,-.24]} rotation={[-.06,.03,-.018]}>
   <Box at={[0,0,-.035]} size={[.76,1.01,.06]} color="#927c59" map={m.wood}/>
   <Box at={[0,0,0]} size={[.68,.94,.005]} color="#bda98a"/>
   <mesh position={[0,0,.004]} receiveShadow><planeGeometry args={[.66,.924]}/><meshStandardMaterial map={tex} roughness={.95} color="#e1dbcb"/></mesh>
   <Box at={[0,.458,.013]} size={[.32,.025,.026]} color="#686d60" metal={.41} rough={.51}/>
  </group>
  <Box at={[0,.842,-.23]} size={[.68,.042,.27]} color="#776148" map={m.wood}/>
  <Rod a={[-.28,.84,-.39]} b={[-.28,1.55,-.31]} radius={.014} color="#504f40" metal={.29}/>
  <Rod a={[.28,.84,-.39]} b={[.28,1.55,-.31]} radius={.014} color="#504f40" metal={.29}/>
  <group position={[.67,.825,-.34]} rotation={[0,.18,0]}>
   {[0,1,2].map(k=><Box key={k} at={[0,k*.035,0]} size={[.28,.032,.41]} color={['#465753','#655f4b','#87745a'][k]} map={m.wood}/>)}
  </group>
  {/* The lamp is intentionally off-camera: never obscure the editorial card. */}
 </>;
};
const AdditionalWorld:FC<{mode:'indicios'|'fiscalia';time:number}>=({mode,time})=><ThreeStage cameraPosition={[0,1.5,2.4]} fov={39} ambient={.10} keyLight={.21} shadows>
 {mode==='indicios'?(time<4.6?<Possessions time={time}/>:<DoorStudy time={time-4.6}/>):(time<3.45?<ArchiveShelf time={time}/>:<AdvanceCard time={time-3.45}/>)}
 </ThreeStage>;
const Overlay:FC<{mode:WorldMode;time:number;guide?:boolean}>=({mode,time,guide})=>{
 const a=tween(time,.12,.55),isId=mode==='identidad',isEvidence=mode==='indicios',isAdvance=mode==='fiscalia';
 const title=mode==='vecinos'?'ALERTA VECINAL':mode==='umbral'?'LA INVESTIGACIÓN':isId?'IDENTIDAD REPORTADA':isEvidence?'DATOS REPORTADOS':'9 NOV · AVANCE REPORTADO';
 const lines=mode==='vecinos'?['Un olor llamó','la atención.']:mode==='umbral'?['Una investigación','comenzó.']:isId?['Dos personas','de origen alemán.']:isEvidence?(time<4.6?['Pertenencias y documentos','seguían en la vivienda.']:['Sin indicios de','entrada forzada.']):['La investigación','tomó otro rumbo.'];
 return <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
  <defs><linearGradient id="world-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset=".56" stopColor="#0a1012" stopOpacity="0"/><stop offset=".79" stopColor="#0a1012" stopOpacity=".53"/><stop offset="1" stopColor="#0a1012" stopOpacity=".97"/></linearGradient></defs>
  <rect width="720" height="1280" fill="url(#world-bottom)"/>
  <g opacity={a}>
   <path d="M51 845H109" stroke="#bc382e" strokeWidth="3"/>
   <text x="51" y="881" fontFamily="DejaVu Sans Mono, monospace" fontSize="18" fontWeight="bold" letterSpacing="1.7" fill="#e0b96f">{title}</text>
   {lines.map((s,i)=><text key={s} x="50" y={936+i*48} fontFamily="Georgia, Times New Roman, serif" fontSize={isEvidence&&time<4.6?37:43} fill="#f3e7ce" fontWeight="bold">{s}</text>)}
   <text x="51" y="1039" fontFamily="DejaVu Sans Mono, monospace" fontSize="15" fill="#bcb19b">{mode==='vecinos'?'Meridiano · 4 nov 2026':mode==='umbral'?'Nayarit.tv · 4 nov 2026':isId?'La Jornada · 5 nov 2026':isEvidence?'Sentido Común · 10 nov 2026':'Reporteros MX · 9 nov 2026'}</text>
  </g>
  <text x="360" y="1111" textAnchor="middle" fontFamily="DejaVu Sans Mono, monospace" fontSize="14" fill="#e2d8c2">{isId||isAdvance?'FICHAS EDITORIALES · NO SON DOCUMENTOS REALES':isEvidence?'OBJETOS SIMBÓLICOS · NO SON INDICIOS REALES':'ILUSTRACIÓN 3D · NO ES UNA RECONSTRUCCIÓN REAL'}</text>
  {guide&&<text x="360" y="1213" textAnchor="middle" fontFamily="monospace" fontSize="13" fill="#d6be8f">LOCUCIÓN GUÍA · NO PUBLICAR</text>}
 </svg>;
};
const LoadedWorld:FC<{mode:Exclude<WorldMode,'identidad'|'indicios'|'fiscalia'>;time:number}>=({mode,time})=>{
 const asset=useObserver();
 if(!asset)return <AbsoluteFill style={{background:'#111b1d'}}/>;
 return <ThreeStage cameraPosition={[0,1.6,4]} fov={40} ambient={.12} keyLight={.25} shadows>
  {mode==='vecinos'?<Exterior time={time} asset={asset}/>:time<3?<Hall time={time} asset={asset}/>:<Desk time={time-3} mode="archive"/>}
 </ThreeStage>;
};
export const CinematicWorld:FC<{mode:WorldMode;duration:number;guide?:boolean}>=({mode,guide})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),time=f/fps;
 return <AbsoluteFill style={{background:'#111b1d'}}>
  <CinematicGrade vignette={.19} contrast={1.045} saturation={.78}>
   {mode==='indicios'||mode==='fiscalia'?<AdditionalWorld mode={mode} time={time}/>:mode==='identidad'?<ThreeStage cameraPosition={[0,2.4,1.1]} fov={38} ambient={.18} keyLight={.28} shadows><Desk mode="identity" time={time}/></ThreeStage>:<LoadedWorld mode={mode} time={time}/>}
  </CinematicGrade>
  <Overlay mode={mode} time={time} guide={guide}/>
 </AbsoluteFill>;
};

// Reusable physical sets for the final editorial sequence of this project.
export {Camera,Box,Rod,WorldLight,Dust,Envelope,Paper,DeskLamp,DoorTrim,WarmPane,useMats,tween,vMix};
export type {V,Pose};
