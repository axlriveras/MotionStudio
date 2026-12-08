import {useEffect,useLayoutEffect,useMemo,type FC} from 'react';
import {useThree} from '@react-three/fiber';
import * as T from 'three';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {ThreeStage} from '../../../../shared/cinematic/three';
import {CinematicGrade} from '../../../../shared/cinematic/motion';

type V=[number,number,number];
type Mode='opening'|'finding'|'indicios'|'recap';
type CardKind='photo'|'place'|'date'|'finding'|'clues'|'calendar'|'question'|'press'|'note';
type CardSpec={kind:CardKind;x:number;y:number;w:number;h:number;angle:number;depth:number};
const cardSpecs:CardSpec[]=[
 {kind:'photo',x:76,y:339,w:237,h:190,angle:-7,depth:.19},
 {kind:'place',x:404,y:353,w:222,h:137,angle:6,depth:.18},
 {kind:'press',x:94,y:534,w:220,h:37,angle:-3,depth:.18},
 {kind:'date',x:369,y:534,w:273,h:137,angle:-3,depth:.19},
 {kind:'finding',x:58,y:581,w:264,h:177,angle:-4,depth:.23},
 {kind:'note',x:80,y:765,w:225,h:34,angle:3,depth:.18},
 {kind:'clues',x:374,y:708,w:266,h:151,angle:-2,depth:.22},
 {kind:'calendar',x:69,y:817,w:262,h:195,angle:-4,depth:.19},
 {kind:'question',x:399,y:911,w:235,h:114,angle:5,depth:.21},
];
const point=(x:number,y:number,z=0):V=>[(x-360)/100,(640-y)/100,z];
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function rng(seed:number){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function canvas(w:number,h:number){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(!g)throw Error('Canvas 2D unavailable');return {c,g};}
function texture(c:HTMLCanvasElement){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function materialTexture(type:'cork'|'wood'|'wall'){
 const {c,g}=canvas(768,768),r=rng(type==='cork'?51:type==='wood'?83:109);
 const bg=type==='cork'?'#6c5139':type==='wood'?'#493322':'#35352e';g.fillStyle=bg;g.fillRect(0,0,768,768);
 for(let i=0;i<33000;i++){const x=r()*768,y=r()*768;g.globalAlpha=.05+r()*.18;g.fillStyle=i%3===0?'#c4a277':'#20170e';const s=type==='cork'?1+r()*3.5:1+r()*1.4;g.fillRect(x,y,s,type==='wood'?s*.55:s*.7);}
 if(type==='wood'){for(let i=0;i<150;i++){g.strokeStyle=i%3?'#1e140d':'#9f7750';g.globalAlpha=.11+r()*.15;const y=r()*768;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(240,y+12*r(),520,y-9*r(),768,y);g.stroke();}}
 g.globalAlpha=1;return texture(c);
}
function paperTexture(s:CardSpec,revealed:boolean,blur=0){
 const {c,g}=canvas(s.w*3,s.h*3),r=rng(107+s.x*19+s.y*31);g.scale(3,3);
 const colors:Record<CardKind,string>={photo:'#dad7c9',place:'#e6dfcf',date:'#d9ceba',finding:'#e5decb',clues:'#d7d5c8',calendar:'#c9b98e',question:'#c1ab73',press:'#bdb8a9',note:'#c0b394'};
 g.fillStyle=colors[s.kind];g.fillRect(0,0,s.w,s.h);
 for(let i=0;i<Math.round(s.w*s.h*.13);i++){g.globalAlpha=.025+r()*.10;g.fillStyle=i%3===0?'#fff0d3':'#665331';g.fillRect(r()*s.w,r()*s.h,.2+r()*1.5,.25+r()*.7);}
 g.globalAlpha=1;
 // Offset stains and fine creases break the perfectly uniform graphic surface.
 for(let i=0;i<6;i++){const xx=r()*s.w,yy=r()*s.h,rr=7+r()*18;const stain=g.createRadialGradient(xx,yy,0,xx,yy,rr);stain.addColorStop(0,'rgba(91,67,42,.10)');stain.addColorStop(1,'rgba(91,67,42,0)');g.fillStyle=stain;g.fillRect(xx-rr,yy-rr,rr*2,rr*2);}
 const edge=g.createRadialGradient(s.w*.5,s.h*.5,10,s.w*.5,s.h*.5,Math.max(s.w,s.h)*.72);edge.addColorStop(0,'rgba(96,61,30,0)');edge.addColorStop(1,'rgba(80,49,24,.18)');g.fillStyle=edge;g.fillRect(0,0,s.w,s.h);
 const txt=(value:string,x:number,y:number,size:number,family='Arial',bold=false,color='#2a251d')=>{g.fillStyle=color;g.font=(bold?'bold ':'')+size+'px '+family;g.fillText(value,x,y,s.w-x-9);};
 const label=(v:string,x=15,y=25,size=10)=>txt(v,x,y,size,'monospace',true,'#8d392d');
 const head=(v:string,x:number,y:number,size:number)=>txt(v,x,y,size,'Georgia',true);
 const rule=(x:number,y:number,w:number,color='#9c8059')=>{g.strokeStyle=color;g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.stroke();};
 if(s.kind==='photo'){
  // A distinctly editorial newspaper-style clipping, not an invented photo or facsimile.
  label('ARCHIVO DE PRENSA',12,21,10);rule(12,27,s.w-24,'#80745e');
  head('Hallazgo',12,61,31);head('en Tepic',12,95,31);
  txt('4 de noviembre de 2026',12,116,10,'monospace');
  rule(12,125,s.w-24,'#827251');
  for(let col=0;col<2;col++)for(let row=0;row<4;row++){g.globalAlpha=.3;rule(12+col*106,135+row*7,72+r()*21,'#5e5545');}
  g.globalAlpha=1;txt('RESUMEN EDITORIAL · NO FACSIMIL',12,180,8.5,'monospace');
 }else if(s.kind==='place'){label('UBICACIÓN DEL HALLAZGO',13,23,9);head('TEPIC',13,68,45);txt('NAYARIT',14,91,15,'Arial',true);rule(14,101,s.w-28);txt('Lomas del Encanto',14,122,14);}
 else if(s.kind==='date'){label('HALLAZGO / FECHA');head('04 NOV 2026',14,76,36);txt('Pareja de origen alemán',15,108,15);rule(15,118,202,'#9b4435');}
 else if(s.kind==='finding'){label('DATOS REPORTADOS');head('Dos personas',15,72,32);txt('halladas sin vida',15,105,20);txt('y abrazadas.',15,134,22,'Georgia',true);g.strokeStyle='#96382c';g.lineWidth=2.1;g.beginPath();g.moveTo(14,145);g.quadraticCurveTo(80,150,161,143);g.stroke();}
 else if(s.kind==='clues'){label('INDICIOS INFORMADOS');txt('Sin robo reportado',15,66,21,'Arial',true);txt('Sin ingreso forzado',15,95,20,'Arial',true);rule(15,108,236);txt('DECLARACIONES DE FISCALÍA',15,131,9,'monospace');}
 else if(s.kind==='calendar'){label('REFERENCIA VECINAL');head('12 días',14,92,61);txt('de ausencia referida',15,119,17,'Arial',true);for(let i=0;i<12;i++){const x=16+(i%6)*37,y=132+Math.floor(i/6)*20;g.fillStyle='#b5a07b';g.fillRect(x,y,29,15);g.strokeStyle='#8e3b2f';g.lineWidth=1.5;g.beginPath();g.moveTo(x+4,y+11);g.lineTo(x+24,y+4);g.stroke();}txt('NO FECHA DE FALLECIMIENTO',15,182,9,'monospace');}
 else if(s.kind==='question'){label(revealed?'FISCALÍA / 09–10 NOV':'CIRCUNSTANCIAS',15,23);head(revealed?'Intoxicación':'¿Qué ocurrió?',15,58,29);txt(revealed?'Causa de muerte informada':'Preguntas pendientes',15,87,14);}
 else if(s.kind==='press'){label('04 NOV · REPORTES LOCALES',10,23);}
 else if(s.kind==='note'){label('BODEGA · DATO REPORTADO',10,22);}
 if(blur>0){const copy=canvas(c.width,c.height);copy.g.filter='blur('+blur+'px)';copy.g.drawImage(c,0,0);return texture(copy.c);}
 return texture(c);
}
function paperBacking(w:number,h:number,color:string){return <mesh castShadow receiveShadow position={[0,0,-.012]}><boxGeometry args={[w,h,.024]}/><meshStandardMaterial color={color} roughness={.97}/></mesh>;}
const PaperCard:FC<{spec:CardSpec;revealed:boolean;focus:number}>=({spec:s,revealed,focus})=>{
 const maps=useMemo(()=>[paperTexture(s,revealed),paperTexture(s,revealed,3)], [s,revealed]);
 useEffect(()=>()=>maps.forEach(m=>m.dispose()),[maps]);
 const center=point(s.x+s.w/2,s.y+s.h/2,s.depth);
 return <group position={center} rotation={[0,0,-s.angle*Math.PI/180]}>
  {paperBacking(s.w/100,s.h/100,'#a18b66')}
  <mesh receiveShadow position={[0,0,.002]}><planeGeometry args={[s.w/100,s.h/100]}/><meshStandardMaterial map={maps[0]} roughness={.95} side={T.DoubleSide}/></mesh>
  {focus>.25&&<mesh receiveShadow position={[0,0,.005]} renderOrder={1}><planeGeometry args={[s.w/100,s.h/100]}/><meshStandardMaterial map={maps[1]} opacity={clamp((focus-.25)/.42)} transparent depthWrite={false} roughness={.95} side={T.DoubleSide}/></mesh>}
 </group>;
};
const Box:FC<{at:V;size:V;color:string;map?:T.Texture;roughness?:number;shadow?:boolean}>=({at,size,color,map,roughness=.9,shadow=true})=><mesh position={at} castShadow={shadow} receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} map={map} roughness={roughness}/></mesh>;
const Anchor:FC<{x:number;y:number;dark?:boolean}>=({x,y,dark})=><group position={point(x,y,.19)}>
 <mesh castShadow position={[0,0,.09]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.035,.035,.20,10]}/><meshStandardMaterial color="#b6a78e" metalness={.64} roughness={.45}/></mesh>
 <mesh castShadow position={[0,0,.20]}><sphereGeometry args={[.066,14,10]}/><meshStandardMaterial color={dark?'#82724e':'#9d3928'} roughness={.4}/></mesh>
</group>;
// Pin anchors sit in the exposed cork between rotated paper cards.
const pins:readonly (readonly [number,number])[]=[[326,371],[350,323],[390,361],[89,542],[351,512],[640,509],[351,544],[337,588],[354,711],[344,803],[83,806],[352,873],[647,878],[379,897]];
const links:readonly (readonly [number,number])[]=[[0,1],[1,2],[1,6],[0,7],[3,4],[4,5],[4,6],[6,8],[7,9],[8,9],[9,10],[9,11],[11,13]];
const Cord:FC<{a:readonly[number,number];b:readonly[number,number]}>=({a,b})=>{
 const geometry=useMemo(()=>{
  const av=new T.Vector3(...point(a[0],a[1],.36)),bv=new T.Vector3(...point(b[0],b[1],.36)),mid=av.clone().lerp(bv,.5);
  mid.y-=Math.min(.018,av.distanceTo(bv)*.008);mid.z=.28;
  return new T.TubeGeometry(new T.QuadraticBezierCurve3(av,mid,bv),20,.014,8,false);
 },[a,b]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial color="#a33b2e" roughness={.82}/></mesh>;
};
const Tape:FC<{x:number;y:number;angle:number;w:number}>=({x,y,angle,w})=><mesh position={point(x+w/2,y+12,.245)} rotation={[0,0,-angle*Math.PI/180]} receiveShadow><planeGeometry args={[w/100,.24]}/><meshStandardMaterial color="#c8ae76" opacity={.65} transparent depthWrite={false} roughness={.85}/></mesh>;
const Clip:FC<{x:number;y:number;angle:number}>=({x,y,angle})=>{
 const geom=useMemo(()=>{const pts=[[0,0,0],[0,.26,0],[.055,.32,0],[.12,.26,0],[.12,.04,0],[.08,-.01,0],[.045,.05,0],[.045,.24,0]].map(v=>new T.Vector3(v[0],v[1],v[2]));return new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.012,6,false);},[]);
 useEffect(()=>()=>geom.dispose(),[geom]);
 return <mesh geometry={geom} position={point(x,y,.29)} rotation={[0,0,-angle*Math.PI/180]} castShadow><meshStandardMaterial color="#a89a7e" metalness={.8} roughness={.36}/></mesh>;
};
type Pose={f:number;x:number;y:number;distance:number;side:number};
// Three distinct shots: measured wide approach, intentional cut to the finding, then indicios.
const opening:Pose[]=[
 {f:0,x:360,y:636,distance:17.7,side:.52},
 {f:119,x:360,y:637,distance:14.9,side:.24},
];
function poseAt(f:number,mode:Mode,duration:number):Pose{
 const p=clamp(f/Math.max(1,duration-1)),e=p*p*(3-2*p);
 if(mode==='finding')return {f,x:191,y:668,distance:8.6-.38*e,side:-.27+.18*e};
 if(mode==='indicios')return {f,x:506,y:782,distance:8.8-.30*e,side:.24-.10*e};
 if(mode==='recap')return {f,x:360,y:669,distance:16.6+.55*e,side:-.15};
 const a=opening[0],b=opening[1];
 return {f,x:T.MathUtils.lerp(a.x,b.x,e),y:T.MathUtils.lerp(a.y,b.y,e),distance:T.MathUtils.lerp(a.distance,b.distance,e),side:T.MathUtils.lerp(a.side,b.side,e)};
}
const CameraRig:FC<{pose:Pose}>=({pose})=>{
 const {camera}=useThree();
 useLayoutEffect(()=>{const [x,y]=point(pose.x,pose.y);camera.position.set(x+pose.side,y+.15,pose.distance);camera.lookAt(x,y,.16);camera.updateProjectionMatrix();},[camera,pose.x,pose.y,pose.distance,pose.side]);
 return null;
};
const Lamp:FC=()=>{
 const glow=useMemo(()=>{const {c,g}=canvas(128,128);const grad=g.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,221,151,.82)');grad.addColorStop(.22,'rgba(255,185,90,.28)');grad.addColorStop(1,'rgba(255,157,65,0)');g.fillStyle=grad;g.fillRect(0,0,128,128);return texture(c);},[]);
 useEffect(()=>()=>glow.dispose(),[glow]);
 return <group position={[0,4.94,2.25]} scale={1.25}>
 <mesh position={[0,2.6,0]}><cylinderGeometry args={[.025,.025,5.3,12]}/><meshStandardMaterial color="#565348" roughness={.85}/></mesh>
 <mesh position={[0,.3,0]}><cylinderGeometry args={[.19,.20,.24,24]}/><meshStandardMaterial color="#655943" metalness={.6} roughness={.5}/></mesh>
 <mesh castShadow><cylinderGeometry args={[.19,.82,.48,40,1,true]}/><meshStandardMaterial color="#8b7857" metalness={.24} roughness={.68} emissive="#766344" emissiveIntensity={.10} side={T.DoubleSide}/></mesh>
 <mesh position={[0,-.24,0]} rotation={[Math.PI/2,0,0]}><ringGeometry args={[.68,.83,40]}/><meshStandardMaterial color="#b2a17b" metalness={.34} roughness={.5} emissive="#c0a16c" emissiveIntensity={.13} side={T.DoubleSide}/></mesh>
 <mesh position={[0,-.27,0]}><sphereGeometry args={[.19,20,14]}/><meshStandardMaterial color="#ffeac3" emissive="#ffcc84" emissiveIntensity={3.5}/></mesh>
 <sprite position={[0,-.27,.16]} scale={[2.1,1.55,1]}><spriteMaterial map={glow} color="#fff1c4" opacity={.42} transparent blending={T.AdditiveBlending} depthWrite={false} toneMapped={false}/></sprite>
 </group>;
};
const BoardWorld:FC<{pose:Pose;revealed:boolean}>=({pose,revealed})=>{
 const mats=useMemo(()=>({cork:materialTexture('cork'),wood:materialTexture('wood'),wall:materialTexture('wall')}),[]);
 useEffect(()=>()=>Object.values(mats).forEach(t=>t.dispose()),[mats]);
 const focusDistance=(s:CardSpec)=>pose.distance>12?0:Math.hypot(s.x+s.w/2-pose.x,s.y+s.h/2-pose.y)/400;
 return <>
  <CameraRig pose={pose}/>
  <ambientLight intensity={.67} color="#e2d6be"/>
  <spotLight position={[0,4.45,3.3]} angle={.95} penumbra={.8} intensity={69} distance={24} decay={2} color="#ffd6a0" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.00035} shadow-normalBias={.025}/>
  <pointLight position={[-4,1,4]} color="#a7c6c5" intensity={9} distance={18} decay={2}/>
  <pointLight position={[2.8,5.7,4.5]} color="#eed4a1" intensity={4.5} distance={10} decay={2}/>
  <Box at={[0,0,-.65]} size={[28,23,.6]} color="#b0a995" map={mats.wall} shadow={false}/>
  <Box at={point(360,669,-.04)} size={[6.8,8.48,.30]} color="#a28c70" map={mats.wood}/>
  <Box at={point(360,669,.11)} size={[6.32,7.98,.10]} color="#d5c3a1" map={mats.cork}/>
  {[[20,669,.20,8.48],[700,669,.20,8.48],[360,245,6.8,.19],[360,1093,6.8,.19]].map(([x,y,w,h],i)=><Box key={i} at={point(x,y,.18)} size={[w,h,.19]} color="#b89c77" map={mats.wood}/>)}
  <Box at={point(186,434,.175)} size={[2.52,1.95,.025]} color="#82755d"/>
  <Box at={point(520,419,.165)} size={[2.37,1.52,.018]} color="#998c72"/>
  <Box at={point(505,786,.175)} size={[2.91,1.54,.025]} color="#9a8669"/>
  {cardSpecs.map(s=><PaperCard key={s.kind} spec={s} revealed={revealed} focus={focusDistance(s)}/>)}
  {links.map(([a,b],i)=><Cord key={i} a={pins[a]} b={pins[b]}/>)}
  {pins.map(([x,y],i)=><Anchor key={i} x={x} y={y} dark={i%4===0}/>)}
  <Tape x={73} y={332} angle={-11} w={68}/><Tape x={551} y={316} angle={8} w={68}/><Tape x={575} y={698} angle={5} w={58}/>
  <Clip x={280} y={334} angle={8}/><Clip x={612} y={530} angle={-6}/>
  <Lamp/>
  <Box at={[0,-5.02,.7]} size={[9,.16,2.8]} color="#7c694f" map={mats.wood}/>
  <group position={[-2.03,-4.89,1.16]} rotation={[0,-.12,0]}>
   <Box at={[0,0,0]} size={[1.85,.075,1.24]} color="#8d7550"/>
   <Box at={[.04,.055,.03]} size={[1.76,.045,1.15]} color="#b3a07a"/>
   <Box at={[-.055,.091,.055]} size={[1.72,.024,1.09]} color="#d1c29d"/>
  </group>
  <mesh position={[1.65,-4.9,1.25]} rotation={[Math.PI/2,.16,.9]} castShadow><cylinderGeometry args={[.045,.045,1.15,12]}/><meshStandardMaterial color="#3b3222" roughness={.65}/></mesh>
 </>;
};
export const BoardThree:FC<{mode?:Mode;duration?:number;guide?:boolean}>=({mode='opening',duration=540,guide})=>{
 const f=useCurrentFrame(),pose=poseAt(f,mode,duration);
 const dust=useMemo(()=>{const r=rng(533);return Array.from({length:32},()=>({x:r()*720,y:r()*1280,r:.35+r()*1.5,speed:.12+r()*.35,opacity:.06+r()*.14}));},[]);
 const title=mode==='opening'?clamp((f-39)/19):0;
 return <AbsoluteFill style={{background:'#0a0b09'}}>
 <CinematicGrade vignette={.25} contrast={1.04} saturation={.77}>
  <ThreeStage cameraPosition={[0,0,17.5]} fov={42} ambient={.12} keyLight={.15} shadows>
   <BoardWorld pose={pose} revealed={mode==='recap'}/>
  </ThreeStage>
 </CinematicGrade>
 <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
  <defs><linearGradient id="floor-shadow" x1="0" x2="0" y1="0" y2="1"><stop offset=".76" stopColor="#090907" stopOpacity="0"/><stop offset="1" stopColor="#090907" stopOpacity=".72"/></linearGradient><linearGradient id="title-shadow" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#080807" stopOpacity="0"/><stop offset=".62" stopColor="#080807" stopOpacity=".80"/><stop offset="1" stopColor="#080807" stopOpacity=".86"/></linearGradient></defs>
  <rect width="720" height="1280" fill="url(#floor-shadow)"/>
  {dust.map((d,i)=><circle key={i} cx={d.x+Math.sin(f/170+i)*12} cy={(d.y+f*d.speed)%1280} r={d.r} fill="#eed4a4" opacity={d.opacity}/>)}
  {mode==='opening'&&<g opacity={1-clamp((f-79)/33)}><text x="47" y="101" fill="#f0dcad" fontFamily="monospace" fontSize="22" fontWeight="bold" letterSpacing="1">TEPIC, NAYARIT</text><path d="M47 119H242" stroke="#ad4e38" strokeWidth="2"/></g>}
  {title>0&&<g opacity={title}><rect x="0" y="966" width="720" height="240" fill="url(#title-shadow)"/><text x="360" y="1069" textAnchor="middle" fontFamily="monospace" fontSize="16" letterSpacing="2" fill="#dec99d">EXPEDIENTE 001</text><text x="360" y="1126" textAnchor="middle" fontFamily="Georgia, serif" fontSize="49" fontWeight="bold" fill="#f2e7cf">EL ÚLTIMO ABRAZO</text></g>}
  <text x="360" y="1162" textAnchor="middle" fontFamily="monospace" fontSize="14" fill="#e3d7c0">TABLERO EDITORIAL · DATOS REPORTADOS</text>
  {guide&&<text x="360" y="1223" textAnchor="middle" fontFamily="monospace" fontSize="12" fill="#d6be8f">LOCUCIÓN GUÍA · NO PUBLICAR</text>}
 </svg>
 </AbsoluteFill>;
};
