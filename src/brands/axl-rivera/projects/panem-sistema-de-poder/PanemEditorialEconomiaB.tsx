import type {FC,CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Img,Sequence,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,useRemotionEnvironment} from 'remotion';
import {Audio} from '@remotion/media';
import {PanemEditorialRevisionEconomiaA} from './PanemEditorialEconomiaA';
import plan from './editorial-economia-b-plan.json';

const root='brands/axl-rivera/projects/panem-sistema-de-poder/',base=root+'artwork/editorial/economia/';
const ink='#111414',paper='#E7DDC6',red='#8D1C1C',gold='#BD9B65';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',mono='"Courier New",monospace';
const at=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const ease=(v:number)=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
const Type:FC<{children:ReactNode;y:number;size:number;p?:number;color?:string;font?:string}>=({children,y,size,p=1,color=paper,font=display})=>
 <div style={{...at(54,y,612),fontFamily:font,fontSize:size,fontWeight:font===mono?400:800,color,opacity:p,translate:'0 '+(11*(1-p))+'px',lineHeight:1.05,whiteSpace:'nowrap'}}>{children}</div>;
const Header:FC<{children:ReactNode}>=({children})=><>
 <div style={{...at(0,0,720,8),background:red}}/>
 <div style={{...at(54,50,612),fontFamily:mono,fontSize:18,color:paper}}>{children}</div>
 <div style={{...at(54,80,612,1),background:gold}}/>
</>;
const Foot:FC<{children:ReactNode}>=({children})=><div style={{...at(54,1240,612),fontSize:14,fontFamily:mono,color:paper}}>{children}</div>;
const Photo:FC<{name:'escasez'|'abundancia';zoom:number;position:string}>=({name,zoom,position})=>
 <div style={{...at(0,110,720,984),overflow:'hidden'}}>
  <Img src={staticFile(base+name+'.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:position,scale:zoom,transformOrigin:position}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#111414cc,rgba(17,20,20,.48) 12%,transparent 31%,transparent 83%,#111414b3 100%)'}}/>
 </div>;
const Scarcity:FC=()=>{
 const k=useCurrentFrame(),p=ease((k+1)/17)*(1-ease((k-105)/21)),q=ease((k-121)/18)*(1-ease((k-202)/18)),r=ease((k-208)/18)*(1-ease((k-293)/15));
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Photo name="escasez" zoom={1.002+.055*ease(k/308)} position="54% 96%"/>
  <Header>03 / DISTRITO 12</Header>
  <Type y={154} size={26} color={gold} font={mono} p={p}>DISTRITO 12</Type><Type y={196} size={89} p={p}>LA ESCASEZ</Type>
  <Type y={154} size={24} color={gold} font={mono} p={q}>CONDICIONES DE VIDA</Type><Type y={198} size={73} p={q}>COMIDA ESCASA</Type>
  <Type y={154} size={72} p={r}>ELECTRICIDAD</Type><Type y={231} size={77} p={r}>INTERMITENTE</Type>
  <div style={{...at(54,303,238*Math.max(p,q),6),background:red}}/>
  {Array.from({length:6},(_,i)=><div key={i} style={{...at(54+i*41,331,32*ease((k-212-i*2)/14)*r,4),background:red}}/>)}
  <Foot>VIVIENDA / RECREACIÓN CONCEPTUAL</Foot>
 </AbsoluteFill>;
};
const Abundance:FC=()=>{
 const k=useCurrentFrame(),p=ease((k-5)/18);
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Photo name="abundancia" zoom={1.004+.043*ease(k/127)} position="50% 8%"/>
  <Header>03 / EL CAPITOLIO</Header>
  <Type y={154} size={26} color={gold} font={mono} p={p}>EL CAPITOLIO</Type><Type y={196} size={79} p={p}>LA ABUNDANCIA</Type>
  <div style={{...at(54,303,238*p,6),background:red}}/>
  <Foot>BANQUETE / RECREACIÓN CONCEPTUAL</Foot>
 </AbsoluteFill>;
};
const Captions:FC=()=>{
 const f=useCurrentFrame(),ms=f*1000/30,c=plan.cues.find(q=>q.startMs<=ms&&ms<q.endMs);
 return c?<div style={{...at(45,1134,630,80),display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><div style={{background:ink,borderBottom:'3px solid '+gold,color:'#f8f2e4',fontFamily:'Arial,sans-serif',fontSize:27,fontWeight:700,lineHeight:1.23,textAlign:'center',padding:'5px 12px',maxWidth:590}}>{c.text}</div></div>:null;
};
export const editorialEconomiaBDuration=plan.duration;
export const PanemEditorialEconomiaB:FC=()=>{
 const {width,height}=useVideoConfig(),env=useRemotionEnvironment(),available=new Set(getStaticFiles().map(x=>x.name));
 const missing=[base+'escasez.jpg',base+'abundancia.jpg',root+plan.audio].filter(x=>!available.has(x));
 if(missing.length){
  if(env.isRendering)throw Error('Faltan recursos de 03B. Importa Panem-Parte03B-recursos.zip.');
  return <AbsoluteFill style={{background:ink,color:paper,justifyContent:'center',alignItems:'center',textAlign:'center',padding:70,fontFamily:display,fontSize:40}}>Parte 03B: importa los recursos antes de renderizar.</AbsoluteFill>;
 }
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <div style={{...at(0,0,720,1280),transformOrigin:'0 0',transform:'scale('+Math.min(width/720,height/1280)+')',overflow:'hidden'}}>
   <Sequence name="Distrito 12 / escasez" from={0} durationInFrames={309}><Scarcity/></Sequence>
   <Sequence name="Capitolio / abundancia" from={309} durationInFrames={128}><Abundance/></Sequence>
   <Captions/>
  </div>
  <Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>
 </AbsoluteFill>;
};
export const editorialRevisionEconomiaBDuration=plan.from+plan.duration;
export const PanemEditorialRevisionEconomiaB:FC=()=> <AbsoluteFill>
 <Sequence name="Apertura, origen y 03A aprobados" from={0} durationInFrames={plan.from}><PanemEditorialRevisionEconomiaA/></Sequence>
 <Sequence name="Parte 03B" from={plan.from} durationInFrames={plan.duration}><PanemEditorialEconomiaB/></Sequence>
</AbsoluteFill>;
