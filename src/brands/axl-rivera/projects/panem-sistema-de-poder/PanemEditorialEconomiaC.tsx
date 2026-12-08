import type {FC,CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Img,Sequence,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,useRemotionEnvironment} from 'remotion';
import {Audio} from '@remotion/media';
import {PanemEditorialRevisionEconomiaB} from './PanemEditorialEconomiaB';
import plan from './editorial-economia-c-plan.json';

const root='brands/axl-rivera/projects/panem-sistema-de-poder/',photo=root+'artwork/editorial/economia/distribucion.jpg',paperPath=root+'artwork/editorial/origen/papel.jpg';
const ink='#111414',paper='#E7DDC6',red='#8D1C1C',gold='#BD9B65';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',mono='"Courier New",monospace';
const at=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const ease=(v:number)=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
const Type:FC<{children:ReactNode;x?:number;y:number;size:number;p?:number;color?:string;font?:string}>=({children,x=54,y,size,p=1,color=paper,font=display})=>
 <div style={{...at(x,y),fontFamily:font,fontSize:size,fontWeight:font===mono?400:800,color,opacity:p,translate:'0 '+(11*(1-p))+'px',lineHeight:1.05,whiteSpace:'nowrap'}}>{children}</div>;
const Header:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><>
 <div style={{...at(0,0,720,8),background:red}}/>
 <div style={{...at(54,50,612),fontFamily:mono,fontSize:18,color:light?ink:paper}}>{children}</div>
 <div style={{...at(54,80,612,1),background:light?red:gold}}/>
</>;
const Foot:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...at(54,1240,612),fontSize:14,fontFamily:mono,color:light?ink:paper}}>{children}</div>;
const Rule:FC<{y:number;p:number;h?:number}>=({y,p,h=2})=><div style={{...at(54,y,612*p,h),background:red}}/>;
const Extractive:FC=()=>{
 const f=useCurrentFrame(),p=ease((f-7)/20)*(1-ease((f-111)/19)),q=ease((f-124)/22),y=1280-640*q;
 const a=ease((f-132)/20),b=ease((f-173)/24),c=ease((f-262)/24),end=298+95*b;
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Img src={staticFile(photo)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'52% 40%',scale:1.012+.083*ease(f/379),transformOrigin:'52% 40%'}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#11141447,transparent 20%,transparent 60%,#111414eb 100%)'}}/>
  <Header>03 / ECONOMÍA EXTRACTIVA</Header>
  <Type y={838} size={100} p={p}>ECONOMÍA</Type><Type y={938} size={91} p={p}>EXTRACTIVA</Type>
  <div style={{...at(54,1044,264*ease((f-16)/23)*p,6),background:red}}/>
  <div style={{...at(0,y,720,640),background:paper,overflow:'hidden'}}>
   <Img src={staticFile(paperPath)} style={{...at(0,-640,720,1280),objectFit:'cover'}}/>
   <div style={{...at(0,0,720,7),background:red}}/>
   <Type y={44} size={55} color={ink} p={a}>DISTRITOS</Type>
   <Type x={416} y={44} size={55} color={ink} p={b}>CAPITOLIO</Type>
   <Type y={112} size={23} font={mono} color={ink} p={a}>PRODUCCIÓN</Type>
   <Type x={416} y={112} size={23} font={mono} color={red} p={b}>BENEFICIO</Type>
   <svg width={720} height={640} style={{position:'absolute',inset:0,pointerEvents:'none'}}><path d={'M298 91 H'+end} stroke={red} strokeWidth={4} fill="none"/>{b>.88&&<path d={'M'+(end-13)+' 81 L'+end+' 91 L'+(end-13)+' 101'} stroke={red} strokeWidth={4} fill="none"/>}</svg>
   <Rule y={180} p={b}/>
   <Type y={211} size={30} font={mono} color={ink} p={c}>EL BIENESTAR</Type>
   <Type y={258} size={67} color={red} p={c}>NO REGRESA</Type><Type y={327} size={73} color={ink} p={c}>POR IGUAL</Type>
  </div>
  <Foot light={q>.95}>RECREACIÓN CONCEPTUAL / FLUJO CUALITATIVO</Foot>
 </AbsoluteFill>;
};
const Evidence:FC=()=>{
 const k=useCurrentFrame(),f=k+380,p=k<103?ease(k/15):ease((f-483)/17),q=k<103?ease((f-402)/18):ease((f-531)/22),r=k<103?ease((f-431)/16):ease((f-579)/24);
 return <AbsoluteFill style={{background:paper,overflow:'hidden'}}>
  <Img src={staticFile(paperPath)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
  <Header light>03 / LO QUE SABEMOS</Header>
  {k<103?<>
   <Type y={152} size={89} color={ink} p={p}>LO QUE NO</Type><Type y={247} size={83} color={ink} p={p}>CONOCEMOS</Type><Rule y={351} p={p} h={5}/>
   <Type y={425} size={24} font={mono} color={red} p={q}>01</Type><Type y={474} size={142} color={ink} p={q}>PIB</Type><Type y={625} size={24} font={mono} color={ink} p={q}>PRODUCTO INTERNO BRUTO</Type>
   <Rule y={690} p={r}/><Type y={740} size={24} font={mono} color={red} p={r}>02</Type><Type y={793} size={74} color={ink} p={r}>PRESUPUESTOS</Type>
   <Type y={900} size={24} font={mono} color={red} p={r}>SIN CIFRAS EN EL RELATO</Type>
  </>:<>
   <Type y={152} size={89} color={ink} p={p}>LO QUE SÍ</Type><Type y={246} size={57} color={ink} p={p}>MUESTRA LA NOVELA</Type><Rule y={329} p={p} h={5}/>
   <Type y={398} size={24} font={mono} color={red} p={q}>01</Type><Type y={449} size={64} color={ink} p={q}>CONDICIONES DE VIDA</Type><Rule y={555} p={q}/>
   <Type y={620} size={24} font={mono} color={red} p={r}>02</Type><Type y={680} size={78} color={ink} p={r}>DISTRIBUCIÓN</Type><Type y={769} size={104} color={red} p={r}>DESIGUAL</Type><Rule y={898} p={r} h={6}/>
  </>}
  <Foot light>ANÁLISIS CUALITATIVO / SIN DATOS INVENTADOS</Foot>
 </AbsoluteFill>;
};
const Captions:FC=()=>{
 const f=useCurrentFrame(),ms=f*1000/30,c=plan.cues.find(q=>q.startMs<=ms&&ms<q.endMs);
 return c?<div style={{...at(45,1134,630,80),display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><div style={{background:ink,borderBottom:'3px solid '+gold,color:'#f8f2e4',fontFamily:'Arial,sans-serif',fontSize:27,fontWeight:700,lineHeight:1.23,textAlign:'center',padding:'5px 12px',maxWidth:590}}>{c.text}</div></div>:null;
};
export const editorialEconomiaCDuration=plan.duration;
export const PanemEditorialEconomiaC:FC=()=>{
 const {width,height}=useVideoConfig(),env=useRemotionEnvironment(),available=new Set(getStaticFiles().map(x=>x.name));
 const missing=[photo,paperPath,root+plan.audio].filter(x=>!available.has(x));
 if(missing.length){
  if(env.isRendering)throw Error('Faltan recursos de 03C. Importa 02A y Panem-Parte03C-recursos.zip.');
  return <AbsoluteFill style={{background:ink,color:paper,justifyContent:'center',alignItems:'center',textAlign:'center',padding:70,fontFamily:display,fontSize:40}}>Parte 03C: importa los recursos antes de renderizar.</AbsoluteFill>;
 }
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <div style={{...at(0,0,720,1280),transformOrigin:'0 0',transform:'scale('+Math.min(width/720,height/1280)+')',overflow:'hidden'}}>
   <Sequence name="Economía extractiva / flujo de recursos" from={0} durationInFrames={380}><Extractive/></Sequence>
   <Sequence name="Límites de la evidencia y distribución" from={380} durationInFrames={285}><Evidence/></Sequence>
   <Captions/>
  </div>
  <Audio src={staticFile(root+plan.audio)} trimBefore={plan.chapterFrom} volume={1}/>
 </AbsoluteFill>;
};
export const editorialRevisionEconomiaCDuration=plan.from+plan.duration;
export const PanemEditorialRevisionEconomiaC:FC=()=> <AbsoluteFill>
 <Sequence name="Apertura, origen, 03A y 03B aprobados" from={0} durationInFrames={plan.from}><PanemEditorialRevisionEconomiaB/></Sequence>
 <Sequence name="Parte 03C" from={plan.from} durationInFrames={plan.duration}><PanemEditorialEconomiaC/></Sequence>
</AbsoluteFill>;
