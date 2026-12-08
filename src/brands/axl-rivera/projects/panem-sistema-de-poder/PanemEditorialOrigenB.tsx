import type {FC,CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Img,Sequence,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,useRemotionEnvironment} from 'remotion';
import {Audio} from '@remotion/media';
import {PanemEditorialRevision as RevisionA} from './PanemEditorialOrigenA';
import plan from './editorial-origen-b-plan.json';

const root='brands/axl-rivera/projects/panem-sistema-de-poder/',base=root+'artwork/editorial/origen/';
const ink='#111414',paper='#E7DDC6',red='#8D1C1C',gold='#BD9B65';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',mono='"Courier New",monospace';
const at=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const ease=(v:number)=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
const Type:FC<{children:ReactNode;x?:number;y:number;size:number;p?:number;color?:string;font?:string}>=({children,x=54,y,size,p=1,color=paper,font=display})=>
 <div style={{...at(x,y,666-x),fontFamily:font,fontSize:size,fontWeight:font===mono?400:800,color,opacity:p,translate:'0 '+(11*(1-p))+'px',lineHeight:1.05,whiteSpace:'nowrap'}}>{children}</div>;
const Header:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><>
 <div style={{...at(0,0,720,8),background:red}}/>
 <div style={{...at(54,50,612),fontFamily:mono,fontSize:18,color:light?ink:paper,textShadow:light?'none':'0 1px 6px #000'}}>{children}<div style={{height:1,background:light?red:gold,marginTop:11}}/></div>
</>;
const Foot:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...at(54,1240,612),fontSize:14,fontFamily:mono,color:light?ink:paper}}>{children}</div>;
const Fundacion:FC=()=>{
 const f=useCurrentFrame(),p=ease((f-26)/20),q=ease((f-59)/22);
 return <AbsoluteFill style={{background:paper,overflow:'hidden'}}>
  <Img src={staticFile(base+'papel.jpg')} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
  <Header light>02 / FUNDACIÓN</Header>
  <Type y={132} size={37} color={ink} p={ease(f/15)}>DE ESE PASADO</Type>
  <Type x={47} y={175} size={90} color={ink} p={ease((f-4)/20)}>NACE PANEM</Type>
  <div style={{...at(54,282,612*ease((f-10)/23),6),background:red}}/>
  <div style={{...at(166,354,388,152),background:ink,color:paper,textAlign:'center',opacity:p}}>
   <div style={{position:'absolute',top:21,left:0,right:0,fontFamily:mono,fontSize:19,color:gold}}>UNA CAPITAL</div>
   <div style={{position:'absolute',top:67,left:0,right:0,fontFamily:display,fontSize:54,fontWeight:800,lineHeight:1}}>CAPITOLIO</div>
  </div>
  <svg width={720} height={1280} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
   <path d={'M360 506 V'+(506+79*q)} fill="none" stroke={red} strokeWidth={3}/>
   <path d={'M86 585 H'+(86+548*q)} fill="none" stroke={red} strokeWidth={2}/>
  </svg>
  <Type y={631} size={124} color={red} p={q}>13</Type>
  <Type x={199} y={655} size={63} color={ink} p={q}>DISTRITOS</Type>
  {Array.from({length:13},(_,i)=>{const k=ease((f-69-i*2)/15),row=i<7?0:1,j=i<7?i:i-7;return <div key={i} style={{...at(54+j*88+(row?44:0),806+row*110+8*(1-k),76,87),boxSizing:'border-box',opacity:k,background:i===12?ink:'#d9cfb8',border:'1px solid '+(i===12?red:ink),display:'flex',alignItems:'center',justifyContent:'center',color:i===12?paper:ink,fontFamily:mono,fontSize:35}}>{String(i+1).padStart(2,'0')}</div>;})}
  <Foot light>ORGANIZACIÓN INICIAL / ESQUEMA CONCEPTUAL</Foot>
 </AbsoluteFill>;
};
const DiasOscuros:FC=()=>{
 const f=useCurrentFrame(),q=ease((f-90)/24);
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Img src={staticFile(base+'dias-oscuros.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'48% 29%',scale:1.045+.10*ease(f/178),transformOrigin:'48% 29%'}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#11141459,transparent 19%,transparent 53%,#111414e8 100%)'}}/>
  <Header>02 / RUPTURA DEL ORDEN</Header>
  <Type y={784} size={35} color={gold} p={ease((f-10)/20)}>GUERRA CIVIL</Type>
  <Type x={50} y={837} size={93} p={q}>LOS DÍAS</Type>
  <Type x={50} y={929} size={93} p={q}>OSCUROS</Type>
  <div style={{...at(54,1037,288*ease((f-82)/27),6),background:red}}/>
  <Foot>RECREACIÓN CONCEPTUAL / LOS DÍAS OSCUROS</Foot>
 </AbsoluteFill>;
};
const Captions:FC=()=>{const f=useCurrentFrame(),ms=f*1000/30,c=plan.cues.find(q=>q.startMs<=ms&&ms<q.endMs);
 return c?<div style={{...at(45,1134,630,80),display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><div style={{background:ink,borderBottom:'3px solid '+gold,color:'#f8f2e4',fontFamily:'Arial,sans-serif',fontSize:27,fontWeight:700,lineHeight:1.23,textAlign:'center',padding:'5px 12px',maxWidth:590}}>{c.text}</div></div>:null;
};
export const editorialOrigenBDuration=plan.duration;
export const PanemEditorialOrigenB:FC=()=>{
 const {width,height}=useVideoConfig(),env=useRemotionEnvironment(),available=new Set(getStaticFiles().map(x=>x.name));
 const missing=[base+'papel.jpg',base+'dias-oscuros.jpg',root+plan.audio].filter(x=>!available.has(x));
 if(missing.length){
  if(env.isRendering)throw Error('Faltan recursos de 02B. Importa primero 02A y después 02B.');
  return <AbsoluteFill style={{background:ink,color:paper,justifyContent:'center',alignItems:'center',textAlign:'center',padding:70,fontFamily:display,fontSize:40}}>Parte 02B: importa los recursos antes de renderizar.</AbsoluteFill>;
 }
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <div style={{...at(0,0,720,1280),transformOrigin:'0 0',transform:'scale('+Math.min(width/720,height/1280)+')',overflow:'hidden'}}>
   <Sequence name="Fundación" from={0} durationInFrames={144}><Fundacion/></Sequence>
   <Sequence name="Días Oscuros" from={144} durationInFrames={179}><DiasOscuros/></Sequence>
   <Captions/>
  </div>
  <Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>
 </AbsoluteFill>;
};
export const editorialRevisionBDuration=plan.from+plan.duration;
export const PanemEditorialRevisionB:FC=()=> <AbsoluteFill>
 <Sequence name="Apertura y 02A aprobadas" from={0} durationInFrames={plan.from}><RevisionA/></Sequence>
 <Sequence name="Parte 02B" from={plan.from} durationInFrames={plan.duration}><PanemEditorialOrigenB/></Sequence>
</AbsoluteFill>;
