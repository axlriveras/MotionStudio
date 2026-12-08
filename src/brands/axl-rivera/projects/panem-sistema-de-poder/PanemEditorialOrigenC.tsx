import type {FC,CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Img,Sequence,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,useRemotionEnvironment} from 'remotion';
import {Audio} from '@remotion/media';
import {PanemEditorialRevisionB} from './PanemEditorialOrigenB';
import plan from './editorial-origen-c-plan.json';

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
const Treaty:FC=()=>{
 const f=useCurrentFrame(),p=ease((f-5)/19),q=ease((f-80)/20),r=ease((f-152)/23);
 return <AbsoluteFill style={{background:paper,overflow:'hidden'}}>
  <Img src={staticFile(base+'papel.jpg')} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
  <Header light>02 / EL NUEVO ORDEN</Header>
  <Type y={126} size={139} color={red} p={p}>12</Type>
  <Type x={216} y={157} size={55} color={ink} p={p}>DISTRITOS</Type><Type x={216} y={216} size={53} color={ink} p={p}>DERROTADOS</Type>
  <div style={{...at(54,293,612*ease((f-22)/27),6),background:red}}/>
  <div style={{...at(54,345,612,298),background:'#DBD2BD',borderTop:'2px solid '+ink,borderBottom:'2px solid '+ink,boxSizing:'border-box',opacity:q,translate:'0 '+(10*(1-q))+'px'}}>
   <div style={{...at(18,22),fontFamily:mono,fontSize:17,color:ink}}>ESTADO DEL DISTRITO</div>
   <div style={{...at(18,65),fontFamily:display,fontSize:124,fontWeight:800,color:ink,lineHeight:1}}>13</div>
   <div style={{...at(175,91),fontFamily:display,fontSize:42,fontWeight:800,color:red,lineHeight:1.05}}>DESTRUCCIÓN<br/>ANUNCIADA</div>
   <div style={{...at(18,210,576,1),background:red}}/>
   <div style={{...at(18,230),fontFamily:mono,fontSize:20,color:red,lineHeight:1.5}}>SEGÚN EL RELATO OFICIAL<br/>DEL CAPITOLIO</div>
  </div>
  <Type y={733} size={72} color={ink} p={r}>EL TRATADO DE</Type><Type y={817} size={81} color={red} p={r}>LA TRAICIÓN</Type>
  <div style={{...at(54,915,612*r,5),background:red}}/>
  <Type y={952} size={22} font={mono} color={ink} p={r}>UN NUEVO ORDEN IMPUESTO</Type>
  <Foot light>SÍNTESIS EDITORIAL / NO DOCUMENTO CANÓNICO</Foot>
 </AbsoluteFill>;
};
const Ritual:FC=()=>{
 const k=useCurrentFrame(),p=ease((k-7)/19)*(1-ease((k-114)/21)),q=ease((k-62)/20)*(1-ease((k-114)/21)),r=ease((k-113)/24),y=1280-536*r,r1=ease((k-132)/22),r2=ease((k-202)/26);
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Img src={staticFile(base+'ritual.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 36%',scale:1.012+.072*ease(k/308),transformOrigin:'50% 36%'}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#11141442,transparent 19%,transparent 54%,#111414f2 100%)'}}/>
  <Header>02 / MEMORIA Y PODER</Header>
  <Type y={805} size={83} p={p}>LOS JUEGOS</Type><Type y={891} size={83} p={p}>DEL HAMBRE</Type>
  <div style={{...at(54,982,315*ease((k-25)/23)*p,6),background:red}}/>
  <Type y={1012} size={36} color={gold} p={q}>UN RITUAL ANUAL</Type>
  <div style={{...at(0,y,720,536),background:paper,overflow:'hidden'}}>
   <Img src={staticFile(base+'papel.jpg')} style={{position:'absolute',top:-744,left:0,width:720,height:1280,objectFit:'cover'}}/>
   <div style={{...at(0,0,720,7),background:red}}/>
   <Type y={40} size={58} color={ink} p={r1}>EL RELATO</Type><Type y={104} size={62} color={ink} p={r1}>DEL PASADO</Type>
   <div style={{...at(54,194,612*r2,2),background:red}}/>
   <svg width={64} height={25} viewBox="0 0 64 25" style={{...at(54,234),opacity:r2}}><path d="M0 12H60M49 3L60 12L49 21" fill="none" stroke={red} strokeWidth={3}/></svg>
   <Type x={133} y={218} size={53} color={red} p={r2}>AUTORIDAD</Type><Type x={134} y={278} size={28} color={ink} font={mono} p={r2}>DEL CAPITOLIO</Type>
  </div>
  <Foot light={r>.95}>RECREACIÓN CONCEPTUAL / MEMORIA Y PODER</Foot>
 </AbsoluteFill>;
};
const Captions:FC=()=>{const f=useCurrentFrame(),ms=f*1000/30,c=plan.cues.find(q=>q.startMs<=ms&&ms<q.endMs);
 return c?<div style={{...at(45,1134,630,80),display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><div style={{background:ink,borderBottom:'3px solid '+gold,color:'#f8f2e4',fontFamily:'Arial,sans-serif',fontSize:27,fontWeight:700,lineHeight:1.23,textAlign:'center',padding:'5px 12px',maxWidth:590}}>{c.text}</div></div>:null;
};
export const editorialOrigenCDuration=plan.duration;
export const PanemEditorialOrigenC:FC=()=>{
 const {width,height}=useVideoConfig(),env=useRemotionEnvironment(),available=new Set(getStaticFiles().map(x=>x.name));
 const missing=[base+'papel.jpg',base+'ritual.jpg',root+plan.audio].filter(x=>!available.has(x));
 if(missing.length){
  if(env.isRendering)throw Error('Faltan recursos de 02C. Importa primero 02A y después 02C.');
  return <AbsoluteFill style={{background:ink,color:paper,justifyContent:'center',alignItems:'center',textAlign:'center',padding:70,fontFamily:display,fontSize:40}}>Parte 02C: importa los recursos antes de renderizar.</AbsoluteFill>;
 }
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <div style={{...at(0,0,720,1280),transformOrigin:'0 0',transform:'scale('+Math.min(width/720,height/1280)+')',overflow:'hidden'}}>
   <Sequence name="Tratado de la Traición" from={0} durationInFrames={239}><Treaty/></Sequence>
   <Sequence name="El ritual anual" from={239} durationInFrames={309}><Ritual/></Sequence>
   <Captions/>
  </div>
  <Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>
 </AbsoluteFill>;
};
export const editorialRevisionCDuration=plan.from+plan.duration;
export const PanemEditorialRevisionC:FC=()=> <AbsoluteFill>
 <Sequence name="Apertura, 02A y 02B aprobadas" from={0} durationInFrames={plan.from}><PanemEditorialRevisionB/></Sequence>
 <Sequence name="Parte 02C" from={plan.from} durationInFrames={plan.duration}><PanemEditorialOrigenC/></Sequence>
</AbsoluteFill>;
