import type {FC,ReactNode} from 'react';
import {useEffect,useLayoutEffect,useMemo,useState} from 'react';
import {AbsoluteFill,Easing,interpolate,staticFile,useCurrentFrame,useDelayRender,useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {ThreeStage} from '../../../../shared/cinematic/three';
import {CinematicGrade} from '../../../../shared/cinematic/motion';

export type WorldMode='vecinos'|'umbral'|'identidad';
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
 <Camera pose={{at:vMix([-.58,1.56,3.9],[-.28,1.53,2.95],p),look:[.02,1.43,-4.1],fov:41}}/>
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
 g.fillStyle='#eee5d1';g.fillRect(0,0,768,1080);
 for(let i=0;i<26000;i++){const a=r();g.fillStyle=a<.55?'rgba(77,65,43,.045)':'rgba(255,255,255,.16)';g.fillRect(r()*768,r()*1080,.6+r()*1.9,.6+r()*1.5);}
 const rule=(y:number,color='#877d66')=>{g.fillStyle=color;g.fillRect(66,y,636,2);};
 g.fillStyle='#5c574b';g.font='bold 24px monospace';g.fillText('NAYARIT EN PUNTO  /  EXP. 001',66,78);rule(105);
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
  const p=tween(time,0,3);pose={at:vMix([.31,1.83,1.11],[.18,1.66,.83],p),look:[.04,.83,-.05],fov:37};
 }else{
  const first=time<2.7,second=time<5.4,p=tween(time,first?0:second?2.7:5.4,first?2.7:second?5.4:8);
  pose=first?{at:vMix([-.40,1.82,.67],[-.31,1.66,.50],p),look:[-.29,.82,.0],fov:35}:second?{at:vMix([.44,1.82,.60],[.33,1.66,.45],p),look:[.27,.82,-.05],fov:35}:{at:vMix([.15,2.73,1.20],[.07,2.48,1.01],p),look:[0,.82,-.02],fov:38};
 }
 const page=tween(time,.28,1.7);
 return <>
 <WorldLight color="#172022" density={.015}/>
 <Camera pose={pose}/>
 <pointLight position={[-.27,1.40,-.33]} color="#ffdaa4" intensity={8.0} distance={5} decay={2}/>
 <spotLight position={[.25,2.6,1.4]} angle={.69} penumbra={.85} intensity={15} color="#b0ccd0" distance={8} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0003}/>
 <Box at={[0,.75,0]} size={[1.80,.13,1.45]} color="#8a6b4f" map={m.wood} rough={.78}/>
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
const Overlay:FC<{mode:WorldMode;time:number;guide?:boolean}>=({mode,time,guide})=>{
 const a=tween(time,.12,.55),isId=mode==='identidad';
 const title=mode==='vecinos'?'ALERTA VECINAL':mode==='umbral'?'LA INVESTIGACIÓN':'IDENTIDAD REPORTADA';
 const lines=mode==='vecinos'?['Un olor llamó','la atención.']:mode==='umbral'?['Una investigación','comenzó.']:['Dos personas','de origen alemán.'];
 return <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
  <defs><linearGradient id="world-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset=".56" stopColor="#0a1012" stopOpacity="0"/><stop offset=".79" stopColor="#0a1012" stopOpacity=".53"/><stop offset="1" stopColor="#0a1012" stopOpacity=".97"/></linearGradient></defs>
  <rect width="720" height="1280" fill="url(#world-bottom)"/>
  <g opacity={a}>
   <path d="M51 845H109" stroke="#bc382e" strokeWidth="3"/>
   <text x="51" y="881" fontFamily="DejaVu Sans Mono, monospace" fontSize="18" fontWeight="bold" letterSpacing="1.7" fill="#e0b96f">{title}</text>
   {lines.map((s,i)=><text key={s} x="50" y={936+i*48} fontFamily="Georgia, Times New Roman, serif" fontSize="43" fill="#f3e7ce" fontWeight="bold">{s}</text>)}
   <text x="51" y="1039" fontFamily="DejaVu Sans Mono, monospace" fontSize="15" fill="#bcb19b">{mode==='vecinos'?'Meridiano · 4 nov 2026':mode==='umbral'?'Nayarit.tv · 4 nov 2026':'La Jornada · 5 nov 2026'}</text>
  </g>
  <text x="360" y="1111" textAnchor="middle" fontFamily="DejaVu Sans Mono, monospace" fontSize="14" fill="#e2d8c2">{isId?'FICHAS EDITORIALES · NO SON DOCUMENTOS REALES':'ILUSTRACIÓN 3D · NO ES UNA RECONSTRUCCIÓN REAL'}</text>
  {guide&&<text x="360" y="1213" textAnchor="middle" fontFamily="monospace" fontSize="13" fill="#d6be8f">LOCUCIÓN GUÍA · NO PUBLICAR</text>}
 </svg>;
};
const LoadedWorld:FC<{mode:Exclude<WorldMode,'identidad'>;time:number}>=({mode,time})=>{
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
   {mode==='identidad'?<ThreeStage cameraPosition={[0,2.4,1.1]} fov={38} ambient={.18} keyLight={.28} shadows><Desk mode="identity" time={time}/></ThreeStage>:<LoadedWorld mode={mode} time={time}/>}
  </CinematicGrade>
  <Overlay mode={mode} time={time} guide={guide}/>
 </AbsoluteFill>;
};
