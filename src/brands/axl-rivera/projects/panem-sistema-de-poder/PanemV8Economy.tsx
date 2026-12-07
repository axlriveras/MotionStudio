import type {FC,ReactNode} from 'react';
import {useMemo,useLayoutEffect} from 'react';
import {AbsoluteFill,Sequence,Img,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,interpolate,Easing,Audio} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {OpticalFinish,useMaterialTextures} from './PanemV8Atmosphere';
import plan from './v8-economy-plan.json';
import flowCamera from './v8-economy-camera.json';

const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const paper='#e5dac0',warm='#c5a276',dark='#101513',rust='#b26d4c',font='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif';
type V=[number,number,number];
type Kind='tecnologia'|'energia'|'transporte'|'agricultura'|'carbon'|'escasez'|'abundancia'|'distribucion';
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(f:number,a:number,d:number)=>interpolate(f,[a,a+Math.max(1,d)],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const rand=(i:number)=>((Math.sin(i*91.713+4.2)*43758.5453)%1+1)%1;
const meta:Record<Kind,{id:string;title:string;label:string;camera:V;target:V}> = {
 tecnologia:{id:'03',title:'Tecnología',label:'DISTRITO 03',camera:[4.5,6,7.1],target:[0,.25,0]},
 energia:{id:'05',title:'Energía',label:'DISTRITO 05',camera:[5,4.2,7.6],target:[0,.6,0]},
 transporte:{id:'06',title:'Transporte',label:'DISTRITO 06',camera:[5.8,5.6,7.4],target:[0,.35,0]},
 agricultura:{id:'11',title:'Agricultura',label:'DISTRITO 11',camera:[4.4,6.4,7.8],target:[0,.25,0]},
 carbon:{id:'12',title:'Carbón',label:'DISTRITO 12',camera:[1.2,2.8,8.1],target:[0,1.2,-.8]},
 escasez:{id:'12',title:'Lo indispensable',label:'DISTRITO 12',camera:[3.5,5,6.9],target:[0,.35,0]},
 abundancia:{id:'00',title:'La abundancia',label:'EL CAPITOLIO',camera:[3.9,5.4,7.6],target:[0,.35,0]},
 distribucion:{id:'00',title:'Producir no es distribuir',label:'ECONOMÍA EXTRACTIVA',camera:flowCamera.position as V,target:flowCamera.target as V}
};
function Camera({position,target}:{position:V;target:V}){
 const camera=useThree(s=>s.camera);
 useLayoutEffect(()=>{camera.position.set(...position);camera.lookAt(...target);camera.updateProjectionMatrix();},[camera,...position,...target]);
 return null;
}
function Block({position=[0,0,0],size,color,metal=0,rotation=[0,0,0]}:{position?:V;size:V;color:string;metal?:number;rotation?:V}){
 return <mesh position={position} rotation={rotation} receiveShadow castShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.82} metalness={metal}/></mesh>;
}
function Cylinder({position=[0,0,0],r=.3,bottom=r,h=1,color,rotation=[0,0,0],metal=0,segments=24}:{position?:V;r?:number;bottom?:number;h?:number;color:string;rotation?:V;metal?:number;segments?:number}){
 return <mesh position={position} rotation={rotation} receiveShadow castShadow><cylinderGeometry args={[r,bottom,h,segments]}/><meshStandardMaterial color={color} roughness={.74} metalness={metal}/></mesh>;
}
function Track({length=7,x=0,z=0}:{length?:number;x?:number;z?:number}){
 return <group position={[x,0,z]}>{[-.53,.53].map(k=><Block key={k} position={[k,.13,0]} size={[.10,.12,length]} color="#77746a" metal={.52}/>)}{Array.from({length:12},(_,i)=><Block key={i} position={[0,.05,(i-5.5)*length/12]} size={[1.58,.12,.20]} color="#5f4b38"/>)}</group>;
}
function Circuit(){
 return <group>
  <Block position={[0,.11,0]} size={[4.4,.24,3.7]} color="#263d32"/>
  {Array.from({length:10},(_,i)=><group key={i}><Block position={[-1.9+i*.39,.25,-.94]} size={[.042,.014,1.35]} color="#aa8759" metal={.5}/><Block position={[-1.9+i*.39,.25,1.25]} size={[.042,.014,.89]} color="#aa8759" metal={.5}/></group>)}
  <Block position={[0,.39,0]} size={[1.55,.26,1.22]} color="#272927"/>
  <Block position={[0,.54,0]} size={[1.22,.035,.90]} color="#66695e" metal={.35}/>
  {Array.from({length:12},(_,i)=><group key={i}>{[-1,1].map(side=><Block key={side} position={[(i-5.5)*.119,.27,side*.71]} size={[.065,.09,.34]} color="#a98e65" metal={.7}/>)}</group>)}
  {[-1,1].map(sign=><group key={sign}>{Array.from({length:5},(_,i)=><Cylinder key={i} position={[sign*1.56,.43,(i-2)*.56]} r={.12} h={.37} color={i%2?'#aaa99a':'#4d655d'} metal={.45}/>)}</group>)}
 </group>;
}
function Power({frame}:{frame:number}){
 return <group>
  <Block position={[0,.16,0]} size={[4.3,.3,2.4]} color="#52554d"/>
  <Cylinder position={[0,1.1,0]} r={.90} h={1.7} rotation={[0,0,Math.PI/2]} color="#575f5b" metal={.48}/>
  {[-.78,.78].map(x=><Cylinder key={x} position={[x,1.1,0]} r={1.02} h={.13} rotation={[0,0,Math.PI/2]} color="#85877c" metal={.58}/>)}
  <group position={[.91,1.1,0]} rotation={[frame*.023,0,0]}>
   {Array.from({length:9},(_,i)=><group key={i} rotation={[i*2*Math.PI/9,0,0]}><Block position={[0,.51,0]} size={[.09,.65,.21]} color="#b8b6a6" metal={.65}/></group>)}
   <Cylinder r={.25} h={.22} rotation={[0,0,Math.PI/2]} color="#444c47" metal={.5}/>
  </group>
  {[-1.5,1.5].map(x=><group key={x}><Block position={[x,.48,0]} size={[.4,.35,1.2]} color="#4b4a40"/><Cylinder position={[x,1.05,-.68]} r={.14} h={1.7} color="#6e746d" metal={.4}/></group>)}
 </group>;
}
function Transport({frame}:{frame:number}){
 const offset=Math.sin(frame*.013)*.26;
 return <group><Track length={7.4}/><group position={[0,0,offset]}>
  {[-2.1,0,2.1].map((z,i)=><group key={i} position={[0,0,z]}><Block position={[0,.35,0]} size={[1.31,.24,1.8]} color="#3c4140" metal={.4}/>
    <Block position={[0,.86,0]} size={[1.18,.8,1.62]} color={i===0?'#4d554e':'#675343'}/>
    {Array.from({length:6},(_,j)=><Block key={j} position={[.604,.87,(j-2.5)*.25]} size={[.05,.73,.045]} color="#92836b"/>)}
    {[-.57,.57].flatMap(x=>[-.6,.6].map(zz=><Cylinder key={x+','+zz} position={[x,.27,zz]} r={.21} h={.12} color="#2a302d" rotation={[0,0,Math.PI/2]} metal={.4}/>))}
  </group>)}
 </group></group>;
}
function Agriculture(){
 return <group>
  <Block position={[0,.06,0]} size={[5.0,.14,4.5]} color="#69513b"/>
  {Array.from({length:8},(_,i)=><group key={i} position={[(i-3.5)*.59,0,0]}>
   <Block position={[0,.15,0]} size={[.30,.12,4.1]} color={i%2?'#8d7950':'#786342'}/>
   {Array.from({length:7},(_,j)=><group key={j} position={[(rand(i*13+j)-.5)*.07,.20,(j-3)*.59]}>
    <mesh rotation={[0,rand(j+i)*6.28,.13]} castShadow><coneGeometry args={[.095,.43,4]}/><meshStandardMaterial color={j%3?'#8b9054':'#b7a36b'} roughness={1}/></mesh>
   </group>)}
  </group>)}
 </group>;
}
function Mine(){
 return <group>
  <Track length={7.5}/>
  {[-2.8,-.6,1.6].map(z=><group key={z} position={[0,0,z]}>
   {[-1.75,1.75].map(x=><Block key={x} position={[x,1.3,0]} size={[.24,2.6,.27]} color="#6a5440" rotation={[0,0,x>0?.045:-.045]}/>)}
   <Block position={[0,2.55,0]} size={[3.9,.27,.3]} color="#796048"/>
  </group>)}
  {Array.from({length:25},(_,i)=>{const side=i%2?1:-1;return <mesh key={i} position={[side*(1.9+rand(i)*.58),.20+rand(i+99)*.50,(rand(i+17)-.5)*7.6]} rotation={[rand(i)*2,rand(i+9)*3,rand(i+2)*2]} castShadow receiveShadow><dodecahedronGeometry args={[.23+rand(i+90)*.43,0]}/><meshStandardMaterial color={i%3?'#242925':'#383a34'} roughness={.9}/></mesh>;})}
  <mesh position={[0,2.4,-.6]}><sphereGeometry args={[.08,10,8]}/><meshStandardMaterial emissive="#f9c27b" emissiveIntensity={2} color="#f8d3a1"/></mesh>
  <pointLight position={[0,2.3,-.6]} color="#f3ba78" intensity={14} distance={5} decay={2}/>
 </group>;
}
function Plate({position=[0,0,0],full=false}:{position?:V;full?:boolean}){
 const points=useMemo(()=>[new THREE.Vector2(0,.06),new THREE.Vector2(.57,.06),new THREE.Vector2(.76,.10),new THREE.Vector2(.85,.19),new THREE.Vector2(.90,.22),new THREE.Vector2(.95,.18),new THREE.Vector2(.93,.10),new THREE.Vector2(.65,.015),new THREE.Vector2(0,.015)],[]);
 return <group position={position}><mesh castShadow receiveShadow><latheGeometry args={[points,48]}/><meshStandardMaterial color="#bcb49e" roughness={.68} side={THREE.DoubleSide}/></mesh>
 {full&&Array.from({length:9},(_,i)=><mesh key={i} position={[(rand(i+3)-.5)*.85,.16+rand(i)*.17,(rand(i+77)-.5)*.85]} scale={[1.1,.72,1]} castShadow><sphereGeometry args={[.19+rand(i)*.06,10,8]}/><meshStandardMaterial color={['#8b523c','#ac844c','#6c753e'][i%3]} roughness={.92}/></mesh>)}
 </group>;
}
function Tableware({full}:{full:boolean}){
 return <group>
  <Plate full={full}/>
  {full?<><Plate position={[-1.75,0,-.7]} full/><Plate position={[1.75,0,-.6]} full/><Plate position={[.2,0,1.65]} full/>
   {[-1.65,1.65].map(x=><group key={x} position={[x,.02,1.2]}><Cylinder r={.17} h={.08} position={[0,.05,0]} color="#aa9b72" metal={.65}/><Cylinder r={.035} h={.48} position={[0,.28,0]} color="#aa9b72" metal={.65}/><Cylinder r={.23} bottom={.10} h={.34} position={[0,.65,0]} color="#ac9764" metal={.55}/></group>)}
  </>:<mesh position={[.27,.10,-.18]} scale={[1.4,.6,.65]} rotation={[0,.3,0]} castShadow><dodecahedronGeometry args={[.12,0]}/><meshStandardMaterial color="#90704c" roughness={1}/></mesh>}
 </group>;
}
const nodes=flowCamera.nodes.map(n=>({...n,p:n.p as V}));
function flowPose(t:number){const d=mix(flowCamera.farScale,flowCamera.nearScale,t);const p=flowCamera.position;return {position:[p[0]*d+Math.sin(t*Math.PI)*flowCamera.drift,p[1]*d,p[2]*d] as V,rotation:mix(-flowCamera.rotation,flowCamera.rotation,t)};}
function projectFlowLabels(t:number){const pose=flowPose(t),camera=new THREE.PerspectiveCamera(flowCamera.fov,720/1280,.1,1000);camera.position.set(...pose.position);camera.lookAt(...flowCamera.target as V);camera.updateMatrixWorld(true);const yAxis=new THREE.Vector3(0,1,0);return [...nodes.map(n=>({id:n.id,point:new THREE.Vector3(n.p[0],.05,n.p[2]+.72)})),{id:'CAPITOLIO',point:new THREE.Vector3(0,2.0,0)}].map(n=>{const q=n.point.applyAxisAngle(yAxis,pose.rotation).project(camera);return {id:n.id,x:(q.x+1)*360,y:(1-q.y)*640};});}
function Mini({kind}:{kind:string}){
 return <group>{kind==='tecnologia'?<><Block size={[1.1,.24,.9]} position={[0,.12,0]} color="#314e40"/><Block size={[.48,.18,.45]} position={[0,.33,0]} color="#8d8f78"/></>:kind==='energia'?<Cylinder r={.45} h={.75} position={[0,.4,0]} color="#7b8277"/>:kind==='transporte'?<Block position={[0,.23,0]} size={[1.18,.45,.62]} color="#827057"/>:kind==='agricultura'?<>{[-.35,0,.35].map(x=><Block key={x} position={[x,.13,0]} size={[.22,.24,1.05]} color="#92925d"/>)}</>:<mesh position={[0,.36,0]}><dodecahedronGeometry args={[.51,0]}/><meshStandardMaterial color="#464943" roughness={.94}/></mesh>}</group>;
}
function Logistics({frame}:{frame:number}){
 const curves=useMemo(()=>nodes.map(n=>new THREE.QuadraticBezierCurve3(new THREE.Vector3(n.p[0],.16,n.p[2]),new THREE.Vector3(n.p[0]*.5,1.5,n.p[2]*.5),new THREE.Vector3(0,.65,0))),[]);
 const activation=ease(frame,76,40),flows=ease(frame,129,60);
 return <group>
  <Cylinder position={[0,.10,0]} r={1.25} h={.20} color="#4b4537" metal={.15}/>
  <Block position={[0,.32,0]} size={[1.7,.31,1.55]} color="#8f8065"/>
  {[-.62,0,.62].map((x,i)=><group key={x}><Block position={[x,.88+i*.15,0]} size={[.43,1.14+i*.3,.72]} color={i===1?'#9b7756':'#776d57'}/><Block position={[x,1.45+i*.3,0]} size={[.49,.09,.80]} color="#b5a080" metal={.25}/></group>)}
  {nodes.map((n,i)=><group key={n.kind}>
   <group position={n.p}><Cylinder position={[0,.08,0]} r={.78} h={.16} color="#4d5044"/><Mini kind={n.kind}/></group>
   <mesh><tubeGeometry args={[curves[i],24,.025,5,false]}/><meshBasicMaterial color="#bca77c" transparent opacity={.15+.40*activation}/></mesh>
   {frame>=129&&Array.from({length:3},(_,k)=>{const v=curves[i].getPoint(((frame-129+i*9+k*31)%96)/96);return <mesh key={k} position={[v.x,v.y,v.z]}><sphereGeometry args={[.075,8,6]}/><meshBasicMaterial color="#e9b773" transparent opacity={flows}/></mesh>;})}
  </group>)}
 </group>;
}
function Stage({kind,frames}:{kind:Kind;frames:number}){
 const f=useCurrentFrame(),{width,height}=useVideoConfig(),m=meta[kind],tex=useMaterialTextures();
 const t=ease(f,0,frames),isTable=kind==='escasez'||kind==='abundancia',isFlow=kind==='distribucion',isMine=kind==='carbon';
 const distance=mix(1.05,.92,t),position:V=isFlow?flowPose(t).position:[m.camera[0]*distance+Math.sin(t*Math.PI)*.27,m.camera[1]*distance,m.camera[2]*distance];
 return <ThreeCanvas width={width} height={height} shadows camera={{position,fov:isFlow?flowCamera.fov:39}} gl={{antialias:true}}>
  <Camera position={position} target={m.target}/>
  <color attach="background" args={['#111614']}/>
  <ambientLight intensity={isMine?.29:.54}/><directionalLight position={[-4,7,5]} color={isTable&&kind==='abundancia'?'#ffe0af':'#e1e7db'} intensity={isMine?1.45:2.6} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-.0002}/>
  <directionalLight position={[4,3,-4]} intensity={.65} color="#adc4c3"/>
  <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[80,80]}/><meshStandardMaterial color={isTable?'#9b8a75':isMine?'#333632':'#454a40'} map={isTable||kind==='transporte'?tex.wood:undefined} bumpMap={tex.bump} bumpScale={.036} roughness={.96}/></mesh>
  <group rotation={[0,isFlow?flowPose(t).rotation:Math.sin(t*Math.PI)*.04,0]}>
   {kind==='tecnologia'?<Circuit/>:kind==='energia'?<Power frame={f}/>:kind==='transporte'?<Transport frame={f}/>:kind==='agricultura'?<Agriculture/>:kind==='carbon'?<Mine/>:kind==='escasez'?<Tableware full={false}/>:kind==='abundancia'?<Tableware full/>:<Logistics frame={f}/>}
  </group>
 </ThreeCanvas>;
}
function Title({children,style}:{children:ReactNode;style?:React.CSSProperties}){
 return <div style={{position:'absolute',fontFamily:font,color:paper,textShadow:'0 3px 16px #080b0acc',...style}}>{children}</div>;
}
function Shot({kind,frames,path,photography,finish}:{kind:Kind;frames:number;path:string;photography:boolean;finish:boolean}){
 const f=useCurrentFrame(),{width}=useVideoConfig(),scale=width/720,m=meta[kind],files=new Set(getStaticFiles().map(x=>x.name));
 // Only independently verified project assets are loaded; no remote calls and no reused opening plates.
 const hasPhoto=photography&&kind!=='distribucion'&&files.has(root+path);
 const isFlow=kind==='distribucion',v=ease(f,0,13),photoMotion=1.04+.05*ease(f,0,frames);
 const reveal=ease(f,76,25),inequality=ease(f,262,35),caution=ease(f,481,35);
 return <AbsoluteFill style={{overflow:'hidden',background:dark}}>
  {hasPhoto?<AbsoluteFill><Img src={staticFile(root+path)} style={{width:'100%',height:'100%',objectFit:'cover',transform:'scale('+photoMotion+')'}}/></AbsoluteFill>:<Stage kind={kind} frames={frames}/>}
  {finish&&<OpticalFinish intensity={hasPhoto?.58:.74}/>}
  <AbsoluteFill style={{background:'linear-gradient(180deg,#080d0be8 0%,#080d0b70 17%,transparent 33%,transparent 69%,#080d0bd9 96%)'}}/>
  <div style={{position:'absolute',width:720,height:1280,transform:'scale('+scale+')',transformOrigin:'top left',overflow:'hidden'}}>
   <Title style={{left:48,top:50,fontSize:18,letterSpacing:2,color:warm,opacity:v}}>PANEM &nbsp; / &nbsp; 03 · ECONOMÍA</Title>
   {!isFlow&&<>
    <Title style={{left:48,top:145,fontSize:24,letterSpacing:2,color:warm,opacity:v}}>{m.label}</Title>
    <Title style={{left:48,top:186,width:624,fontSize:78,lineHeight:.98,fontWeight:900,letterSpacing:-1.7,opacity:v}}>{m.title}</Title>
    {(kind==='escasez'||kind==='abundancia')&&<Title style={{left:48,top:924,width:624,fontSize:32,lineHeight:1.12,fontWeight:700,color:warm,opacity:ease(f,kind==='escasez'?100:20,22)}}>{kind==='escasez'?'Trabajar no garantiza comer.':'La riqueza se concentra.'}</Title>}
    {kind==='carbon'&&<Title style={{left:48,top:900,width:624,fontSize:35,lineHeight:1.1,fontWeight:800,opacity:ease(f,90,30)}}>Los distritos sostienen<br/>la producción.</Title>}
   </>}
   {isFlow&&<>
    <Title style={{left:48,top:135,width:624,fontSize:63,fontWeight:900,lineHeight:1.01,letterSpacing:-1.4,opacity:v}}>Producir no<br/>es distribuir.</Title>
    <Title style={{left:48,top:292,fontSize:21,letterSpacing:1.5,color:warm,opacity:reveal}}>ECONOMÍA EXTRACTIVA</Title>
    {projectFlowLabels(ease(f,0,frames)).map(n=><Title key={n.id} style={{left:n.x,top:n.y,transform:'translate(-50%,-50%)',fontSize:n.id==='CAPITOLIO'?21:23,fontWeight:900,letterSpacing:n.id==='CAPITOLIO'?1.1:.5,color:n.id==='CAPITOLIO'?paper:warm,opacity:reveal,background:'#111614d9',padding:'3px 7px',borderRadius:2}}>{n.id}</Title>)}
    <Title style={{left:48,top:893,width:624,fontSize:36,fontWeight:800,lineHeight:1.08,opacity:inequality*(1-caution)}}>Recursos de la periferia.<br/><span style={{color:rust}}>Beneficios en el centro.</span></Title>
    <Title style={{left:48,top:881,width:624,fontSize:29,lineHeight:1.17,color:warm,opacity:caution}}>Lectura cualitativa.<br/>La novela no ofrece PIB ni presupuestos.</Title>
   </>}
   <Title style={{left:48,bottom:27,fontSize:14,color:warm,letterSpacing:1}}>{hasPhoto?'RECREACIÓN FOTOGRÁFICA CONCEPTUAL':isFlow?'MODELO CONCEPTUAL · NO ES UN MAPA':'RECONSTRUCCIÓN 3D CONCEPTUAL'}</Title>
  </div>
 </AbsoluteFill>;
}
export const economyDuration=plan.duration;
export const PanemV8Economy:FC<{photography:boolean;finish:boolean;voice?:boolean}>=({photography,finish,voice=true})=>{
 const f=useCurrentFrame(),{width}=useVideoConfig(),scale=width/720,cue=plan.cues.find(c=>c.from<=f&&f<c.to),files=new Set(getStaticFiles().map(x=>x.name));
 return <AbsoluteFill style={{background:dark,overflow:'hidden'}}>
  {plan.shots.map(s=><Sequence key={s.id} name={s.id} from={s.from} durationInFrames={s.duration}><Shot kind={s.id.split('/')[1] as Kind} frames={s.duration} path={s.path} photography={photography} finish={finish}/></Sequence>)}
  {cue&&<div style={{position:'absolute',width:720,height:1280,transform:'scale('+scale+')',transformOrigin:'top left',pointerEvents:'none'}}><div style={{position:'absolute',left:44,right:44,top:1128,height:104,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',color:'#fff8e8',fontFamily:'Arial,sans-serif',fontSize:28,fontWeight:600,lineHeight:1.16,textShadow:'0 3px 5px #000,0 0 12px #000'}}>{cue.text}</div></div>}
  {voice&&files.has(root+plan.audio)&&<Audio src={staticFile(root+plan.audio)} volume={1}/>}
 </AbsoluteFill>;
};
