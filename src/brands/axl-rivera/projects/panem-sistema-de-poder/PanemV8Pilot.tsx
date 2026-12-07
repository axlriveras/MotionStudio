import type {FC,ReactNode} from 'react';
import {useMemo} from 'react';
import {AbsoluteFill,Img,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,interpolate,Easing,Audio} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import plan from './v8-pilot-cues.json';
import {CameraRig,DepthDust,OpticalFinish,useMaterialTextures} from './PanemV8Atmosphere';
const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const photoPath=root+'artwork/v8/reaping-bowl.jpg';
const soundPath=root+'audio/v8-pilot-bed.wav';
const fxPhotoPath=root+'artwork/v8/reaping-bowl-fx.jpg';
const paper='#e5d5af',muted='#bba78b',rust='#b46147';
const smooth=(f:number,start:number,length:number)=>interpolate(f,[start,start+length],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const font='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif';
function PaperTexture(){
 return useMemo(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d')!;
  ctx.fillStyle='#d9c69c';ctx.fillRect(0,0,512,256);
  let n=17;
  const random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
  for(let i=0;i<14000;i++){const x=random()*512,y=random()*256;ctx.fillStyle=i%3?'rgba(71,53,26,.09)':'rgba(255,244,220,.18)';ctx.fillRect(x,y,1+random()*2,1+random()*2);}
  ctx.strokeStyle='#988566';ctx.lineWidth=1.3;ctx.strokeRect(15,15,482,226);
  ctx.fillStyle='#534b3b';ctx.font='24px monospace';ctx.textAlign='center';ctx.fillText('DISTRITO 12',256,94);
  ctx.font='17px monospace';ctx.fillText('ENTRADA / COSECHA',256,150);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex;
 },[]);
}
function Paper({x,z,y,turn,appear,accent,texture}:{x:number;z:number;y:number;turn:number;appear:number;accent:boolean;texture:THREE.Texture}){
 return <group position={[x,y+(1-appear)*1.1,z]} rotation={[0,turn+(1-appear)*.25,0]} scale={Math.max(.001,appear)}>
  <mesh receiveShadow castShadow>
   <boxGeometry args={[1.22,.035,.66]}/><meshStandardMaterial color={accent?'#b77f5b':'#d4c6a6'} roughness={.9}/>
  </mesh>
  <mesh position={[0,.019,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[1.21,.65]}/><meshStandardMaterial map={texture} color={accent?'#d49b83':'#ffffff'} roughness={.98}/></mesh>
 </group>;
}
function Table({f,finish}:{f:number;finish:boolean}){
 const texture=PaperTexture(),materials=useMaterialTextures();
 const comparing=f>=444,young=f<276,first=f<174,amount=young?4:20;
 const spread=smooth(f,444,55),cam=smooth(f,276,106),rot=smooth(f,596,70);
 const transition=smooth(f,84,15)*(1-smooth(f,674,24));
 const cards=Array.from({length:amount},(_,i)=>{
  const row=Math.floor(i/4),col=i%4,small=young?1: .9;
  const x=young?(-.86+(i%2)*1.72):mix((col-1.5)*1.12,-2.28+col*.83,spread);
  const z=young?(-.56+Math.floor(i/2)*1.30):(row-2)*.75;
  const a=young?(i===0?84:174+(i-1)*7):276+i*5;
  return <group key={i} scale={young?small:mix(.85,.61,spread)} position={[x,0,z]}><Paper x={0} z={0} y={.055} turn={Math.sin(i*4.13)*.1} appear={smooth(f,a,18)*transition} accent={young?i>0:i>=5} texture={texture}/></group>;
 });
 return <group rotation={[0,mix(-.16,.16,cam)-rot*.16,0]}>
  <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[30,30]}/><meshStandardMaterial color={finish?"#a89b86":"#302a23"} map={finish?materials.wood:undefined} bumpMap={finish?materials.bump:undefined} bumpScale={.045} roughness={.96}/></mesh>
  {cards}
  {comparing&&Array.from({length:5},(_,i)=><group key={'o'+i} position={[1.76,0,(i-2)*.75]} scale={.61}><Paper x={0} z={0} y={.045} turn={Math.sin(i*6)*.12} appear={smooth(f,513+i*7,22)*transition} accent={false} texture={texture}/></group>)}
  {first&&null}
 </group>;
}
function Scene({finish}:{finish:boolean}){
 const f=useCurrentFrame(),{width,height}=useVideoConfig();
 const angle=mix(.94,1.32,smooth(f,84,230));const distance=mix(10.8,16.0,smooth(f,276,106));
 const position:[number,number,number]=[.32*Math.sin(f*.008),distance*Math.sin(angle),distance*Math.cos(angle)];
 return <ThreeCanvas width={width} height={height} shadows camera={{position,fov:38}} gl={{antialias:true,alpha:false}}>
   <CameraRig position={position}/>
   <color attach="background" args={['#151917']}/><ambientLight intensity={.48}/>
   <directionalLight position={[-3,7,4]} intensity={2.6} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-.0002}/>
   <directionalLight position={[5,2,-3]} intensity={.45} color="#a8c4c6"/>
   <Table f={f} finish={finish}/>
   {finish&&<DepthDust frame={f}/>}
 </ThreeCanvas>;
}
function Type({children,opacity=1,style}:{children:ReactNode;opacity?:number;style?:React.CSSProperties}){
 return <div style={{position:'absolute',opacity,color:paper,fontFamily:font,...style}}>{children}</div>;
}
export const PanemV8Pilot:FC<{sound:boolean;photography:boolean;finish?:boolean;voice?:boolean}>=({sound,photography,finish=false,voice=true})=>{
 const f=useCurrentFrame(),{width,height}=useVideoConfig(),s=width/720;
 const files=new Set(getStaticFiles().map(x=>x.name)),selectedPhoto=finish&&files.has(fxPhotoPath)?fxPhotoPath:photoPath,hasPhoto=photography&&files.has(selectedPhoto),hasSound=sound&&files.has(soundPath);
 const intro=1-smooth(f,68,16),out=smooth(f,674,30),young=f<276,comparison=f>=444;
 const cue=plan.cues.find(x=>x.from<=f&&f<x.to);
 const photoOpacity=hasPhoto?Math.max(intro,out):0;
 const sceneOpacity=1-photoOpacity;
 const label=young?'A LOS 12 AÑOS':comparison?'A LOS 16 AÑOS · MISMA EDAD':'A LOS 16 AÑOS';
 return <AbsoluteFill style={{background:'#151917',overflow:'hidden'}}>
  <div style={{position:'absolute',inset:0,opacity:sceneOpacity}}><Scene finish={finish}/></div>
  {hasPhoto&&<AbsoluteFill style={{opacity:photoOpacity}}><Img src={staticFile(selectedPhoto)} style={{width:'100%',height:'100%',objectFit:'cover',transform:'scale('+mix(1.03,1.18,f/888)+')'}}/></AbsoluteFill>}
  {finish&&<OpticalFinish intensity={hasPhoto?mix(.7,1,sceneOpacity):1}/>}
  <AbsoluteFill style={{background:'linear-gradient(180deg,#090c0bd9 0%,transparent 40%,transparent 65%,#090c0bfa 100%)',pointerEvents:'none'}}/>
  <div style={{position:'absolute',width:720,height:1280,transform:'scale('+s+')',transformOrigin:'top left',overflow:'hidden'}}>
   <Type style={{top:54,left:48,fontSize:18,letterSpacing:3,color:muted}}>DISTRITO 12 &nbsp; / &nbsp; LA COSECHA</Type>
   <Type opacity={intro} style={{top:166,left:48,width:620,fontSize:91,lineHeight:.97,fontWeight:900,letterSpacing:-2}}>KATNISS<br/>EVERDEEN</Type>
   <Type opacity={intro} style={{top:365,left:48,fontSize:24,color:muted}}>El precio de sobrevivir</Type>
   <Type opacity={smooth(f,84,16)*(1-out)} style={{top:142,left:48,fontSize:22,letterSpacing:2,color:muted}}>{label}</Type>
   {young&&<Type opacity={smooth(f,84,18)} style={{top:185,left:48,fontSize:124,lineHeight:.9,fontWeight:900}}>4<span style={{fontSize:27,letterSpacing:1,marginLeft:18}}>PAPELETAS</span></Type>}
   {young&&<Type opacity={smooth(f,174,18)} style={{top:843,left:48,width:620,fontSize:38,lineHeight:1.1,fontWeight:800}}>1 obligatoria <span style={{color:rust}}>+ 3</span> por raciones</Type>}
   {!young&&!comparison&&<Type opacity={smooth(f,382,16)} style={{top:185,left:48,fontSize:145,lineHeight:.9,fontWeight:900}}>20<span style={{fontSize:26,marginLeft:16}}>PAPELETAS</span></Type>}
   {!young&&f<382&&<Type opacity={smooth(f,276,15)} style={{top:185,left:48,fontSize:65,fontWeight:900,lineHeight:1.03}}>Cada año<br/>se acumulan.</Type>}
   {comparison&&<Type opacity={smooth(f,444,12)*(1-out)} style={{top:190,left:48,right:48,display:'flex',justifyContent:'space-between'}}><div><div style={{fontSize:112,lineHeight:.95,fontWeight:900}}>20</div><div style={{fontSize:22,color:muted}}>KATNISS</div></div><div style={{opacity:smooth(f,513,16),textAlign:'right'}}><div style={{fontSize:112,lineHeight:.95,fontWeight:900}}>5</div><div style={{fontSize:22,color:muted}}>SIN TESELAS</div></div></Type>}
   {comparison&&<Type opacity={smooth(f,596,20)*(1-out)} style={{top:935,left:48,width:624,fontWeight:900,fontSize:43,lineHeight:1.04}}><span style={{fontSize:94,color:rust}}>4×</span> más papeletas</Type>}
   <Type opacity={out} style={{top:205,left:48,width:624,fontSize:62,fontWeight:900,lineHeight:1.05}}>Más entradas.<br/>No una probabilidad<br/>exacta.</Type>
   <Type opacity={out} style={{top:462,left:48,width:624,fontSize:28,color:muted}}>Falta el total de papeletas en la urna.</Type>
   {cue&&<div style={{position:'absolute',left:44,right:44,top:1134,height:99,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',color:'#fff9ec',fontFamily:'Arial,sans-serif',fontSize:28,fontWeight:600,lineHeight:1.16,textShadow:'0 2px 5px #000,0 0 10px #000'}}>{cue.text}</div>}
   {hasPhoto&&photoOpacity>.1&&<Type style={{bottom:25,left:48,fontSize:14,color:muted,letterSpacing:.8}}>RECREACIÓN CONCEPTUAL</Type>}
  </div>
  {voice&&files.has(root+plan.audio)&&<Audio src={staticFile(root+plan.audio)} trimBefore={plan.audioStartFrame} volume={1}/>}
  {hasSound&&<Audio src={staticFile(soundPath)} volume={.23}/>}
 </AbsoluteFill>;
};
