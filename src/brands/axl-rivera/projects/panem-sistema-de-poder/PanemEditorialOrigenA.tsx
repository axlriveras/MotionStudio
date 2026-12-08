import type {FC,CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Img,Sequence,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,useRemotionEnvironment} from 'remotion';
import {Audio} from '@remotion/media';
import {PanemHybridOpening} from './PanemHybridOpening';
import plan from './editorial-origen-a-plan.json';

const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const base=root+'artwork/editorial/origen/';
const ink='#111414',paper='#E7DDC6',red='#8D1C1C',gold='#BD9B65';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',mono='"Courier New",monospace';
const fill:CSSProperties={position:'absolute',inset:0};
const at=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const ease=(v:number)=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
const Plate:FC<{name:string;height?:number;zoom?:number;position?:string}>=({name,height=1280,zoom=1,position='50% 50%'})=>
 <div style={{...at(0,0,720,height),overflow:'hidden'}}><Img src={staticFile(base+name+'.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:position,scale:zoom,transformOrigin:position}}/></div>;
const Header:FC<{children:ReactNode}>=({children})=><>
 <div style={{...at(0,0,720,8),background:red}}/>
 <div style={{...at(54,50,612),fontFamily:mono,fontSize:18,color:paper,textShadow:'0 1px 6px #000'}}>{children}<div style={{height:1,background:gold,marginTop:11}}/></div>
</>;
const Foot:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...at(54,1240,612),fontSize:14,fontFamily:mono,color:light?ink:paper}}>{children}</div>;
const Type:FC<{children:ReactNode;x?:number;y:number;size:number;p?:number;color?:string;font?:string}>=({children,x=54,y,size,p=1,color=paper,font=display})=>
 <div style={{...at(x,y,666-x),fontFamily:font,fontSize:size,fontWeight:font===mono?400:800,color,opacity:p,translate:'0 '+(11*(1-p))+'px',lineHeight:1.05,whiteSpace:'nowrap'}}>{children}</div>;
const Relato:FC=()=>{
 const f=useCurrentFrame(),p=ease(f/17)*(1-ease((f-83)/17)),q=ease((f-100)/18);
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Plate name="archivo" zoom={1.015+.06*ease(f/243)} position="50% 38%"/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#11141442,transparent 20%,transparent 59%,#111414e6 100%)'}}/>
  <Header>02 / EL ORIGEN DEL PODER</Header>
  <Type y={860} size={78} p={p}>EL ORIGEN</Type><Type y={940} size={78} p={p}>DE PANEM</Type>
  <Type y={832} size={67} p={q}>¿QUIÉN CUENTA</Type><Type y={902} size={76} p={q}>LA HISTORIA?</Type>
  <div style={{...at(54,1001,225*ease((f-8)/23),5),background:red}}/>
  <Type y={1028} size={18} color={gold} font={mono} p={ease((f-164)/15)}>LA VERSIÓN OFICIAL DEL CAPITOLIO</Type>
  <Foot>ARCHIVO / RECREACIÓN CONCEPTUAL</Foot>
 </AbsoluteFill>;
};
const Crisis:FC=()=>{
 const f=useCurrentFrame();
 return <AbsoluteFill style={{background:paper,overflow:'hidden'}}>
  <Plate name="papel"/>
  <Plate name="norteamerica" height={655} zoom={1.01+.045*ease(f/336)} position="52% 46%"/>
  <div style={{...at(0,0,720,118),background:'linear-gradient(180deg,#111414d9,transparent)'}}/>
  <Header>02 / ANTES DE PANEM</Header>
  <div style={{...at(0,625,720,70),background:paper,clipPath:'polygon(0 7%,12% 20%,22% 0%,36% 21%,52% 3%,67% 16%,82% 0%,100% 13%,100% 100%,0 100%)'}}/>
  <Type y={664} size={54} color={ink}>ANTIGUA</Type><Type y={719} size={62} color={ink}>NORTEAMÉRICA</Type>
  {['CATÁSTROFES','CRISIS AMBIENTALES','GUERRAS POR RECURSOS'].map((s,i)=>{
   const p=ease((f-[112,150,200][i])/21),y=829+i*79;
   return <div key={s} style={{opacity:p}}><div style={{...at(54,y,612*p,2),background:red}}/>
    <Type y={y+20} size={21} color={red} font={mono} p={p}>{String(i+1).padStart(2,'0')}</Type>
    <Type x={103} y={y+12} size={35} color={ink} p={p}>{s}</Type>
   </div>;
  })}
  <Foot light>GEOGRAFÍA DE REFERENCIA / RELATO FICTICIO</Foot>
 </AbsoluteFill>;
};
const Captions:FC=()=>{
 const f=useCurrentFrame(),ms=f*1000/30,c=plan.cues.find(q=>q.startMs<=ms&&ms<q.endMs);
 return c?<div style={{...at(45,1134,630,80),display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><div style={{background:ink,borderBottom:'3px solid '+gold,color:'#f8f2e4',fontFamily:'Arial,sans-serif',fontSize:27,fontWeight:700,lineHeight:1.23,textAlign:'center',padding:'5px 12px',maxWidth:590}}>{c.text}</div></div>:null;
};
export const editorialOrigenADuration=plan.duration;
export const PanemEditorialOrigenA:FC=()=>{
 const {width,height}=useVideoConfig(),env=useRemotionEnvironment(),available=new Set(getStaticFiles().map(x=>x.name));
 const missing=[base+'archivo.jpg',base+'norteamerica.jpg',base+'papel.jpg',root+plan.audio].filter(x=>!available.has(x));
 if(missing.length){
  if(env.isRendering)throw Error('Faltan recursos de la parte 02A. Ejecuta npm run panem:editorial:import.');
  return <AbsoluteFill style={{background:ink,color:paper,justifyContent:'center',alignItems:'center',textAlign:'center',padding:70,fontFamily:display,fontSize:40}}>Parte 02A: importa los recursos originales antes de renderizar.</AbsoluteFill>;
 }
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <div style={{...at(0,0,720,1280),transformOrigin:'0 0',transform:'scale('+Math.min(width/720,height/1280)+')',overflow:'hidden'}}>
   <Sequence name="Origen · el relato" from={0} durationInFrames={244}><Relato/></Sequence>
   <Sequence name="Origen · antigua Norteamérica" from={244} durationInFrames={337}><Crisis/></Sequence>
   <Captions/>
  </div>
  <Audio src={staticFile(root+plan.audio)} volume={1}/>
 </AbsoluteFill>;
};
export const PanemEditorialRevision:FC=()=> <AbsoluteFill>
 <Sequence name="Apertura aprobada · sin cambios" from={0} durationInFrames={960}><PanemHybridOpening narration={true} captions={true}/></Sequence>
 <Sequence name="Parte 02A" from={960} durationInFrames={editorialOrigenADuration}><PanemEditorialOrigenA/></Sequence>
</AbsoluteFill>;
