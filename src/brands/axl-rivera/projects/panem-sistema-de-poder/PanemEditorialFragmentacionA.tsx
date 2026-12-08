import type {FC,CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Img,Sequence,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,useRemotionEnvironment} from 'remotion';
import {Audio} from '@remotion/media';
import {PanemEditorialRevisionEconomiaC} from './PanemEditorialEconomiaC';
import plan from './editorial-fragmentacion-a-plan.json';

const root='brands/axl-rivera/projects/panem-sistema-de-poder/',base=root+'artwork/editorial/fragmentacion/';
const ink='#111414',paper='#E7DDC6',red='#8D1C1C',gold='#BD9B65';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',mono='"Courier New",monospace';
const at=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const ease=(v:number)=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
const Type:FC<{children:ReactNode;y:number;size:number;p?:number;color?:string;font?:string}>=({children,y,size,p=1,color=paper,font=display})=>
 <div style={{...at(54,y,612),fontFamily:font,fontSize:size,fontWeight:font===mono?400:800,color,opacity:p,translate:'0 '+(11*(1-p))+'px',lineHeight:1.05,whiteSpace:'nowrap'}}>{children}</div>;
const Header:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><>
 <div style={{...at(0,0,720,8),background:red}}/>
 <div style={{...at(54,50,612),fontFamily:mono,fontSize:18,color:light?ink:paper}}>{children}</div>
 <div style={{...at(54,80,612,1),background:light?red:gold}}/>
</>;
const Foot:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...at(54,1240,612),fontSize:14,fontFamily:mono,color:light?ink:paper}}>{children}</div>;
const Rule:FC<{y:number;p:number;w?:number;h?:number}>=({y,p,w=612,h=2})=><div style={{...at(54,y,w*p,h),background:red}}/>;
const Luxury:FC=()=>{
 const f=useCurrentFrame(),p=ease((f+1)/18)*(1-ease((f-74)/18)),q=ease((f-90)/18)*(1-ease((f-182)/17)),r=ease((f-203)/18);
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <Img src={staticFile(base+'lujo.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 38%',scale:1.012+.09*ease(f/315),transformOrigin:'50% 38%'}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#11141455,transparent 18%,transparent 50%,#1114141c 66%,#111414f5 100%)'}}/>
  <Header>04 / UNA SOCIEDAD FRAGMENTADA</Header>
  <Type y={817} size={79} p={p}>UNA SOCIEDAD</Type><Type y={900} size={89} p={p}>FRAGMENTADA</Type>
  <Type y={817} size={88} p={q}>DISTINTAS</Type><Type y={910} size={88} p={q}>POSICIONES</Type>
  <Type y={801} size={26} color={gold} font={mono} p={r}>DISTRITO 01</Type><Type y={852} size={114} p={r}>LUJO</Type>
  <Rule y={1007} w={260} h={6} p={ease((f+1)/22)}/>
  <Foot>ORFEBRERÍA / RECREACIÓN CONCEPTUAL</Foot>
 </AbsoluteFill>;
};
const Construction:FC=()=>{
 const k=useCurrentFrame(),p=ease((k+1)/16),q=ease((k-76)/18);
 return <AbsoluteFill style={{background:paper,overflow:'hidden'}}>
  <Img src={staticFile(base+'cantera.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 48%',scale:1.01+.055*ease(k/151),transformOrigin:'50% 48%'}}/>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#E7DDC666,transparent 32%,transparent 80%,#111414e1 100%)'}}/>
  <Header light>04 / POSICIÓN EN EL SISTEMA</Header>
  <Type y={113} size={27} color={ink} font={mono} p={p}>DISTRITO</Type><Type y={151} size={131} color={red} p={p}>02</Type>
  <Rule y={285} w={335} h={4} p={p}/>
  <Type y={310} size={57} color={ink} p={p}>CONSTRUCCIÓN</Type>
  <Type y={379} size={37} color={ink} p={q}>ESTRUCTURAS</Type>
  <Type y={420} size={41} color={red} p={q}>MILITARES</Type>
  <Foot>ILUSTRACIÓN CONCEPTUAL / DISTRITO 02</Foot>
 </AbsoluteFill>;
};
const Captions:FC=()=>{
 const f=useCurrentFrame(),ms=f*1000/30,c=plan.cues.find(q=>q.startMs<=ms&&ms<q.endMs);
 return c?<div style={{...at(45,1134,630,80),display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}><div style={{background:ink,borderBottom:'3px solid '+gold,color:'#f8f2e4',fontFamily:'Arial,sans-serif',fontSize:27,fontWeight:700,lineHeight:1.23,textAlign:'center',padding:'5px 12px',maxWidth:590}}>{c.text}</div></div>:null;
};
export const editorialFragmentacionADuration=plan.duration;
export const PanemEditorialFragmentacionA:FC=()=>{
 const {width,height}=useVideoConfig(),env=useRemotionEnvironment(),available=new Set(getStaticFiles().map(x=>x.name));
 const missing=[base+'lujo.jpg',base+'cantera.jpg',root+plan.audio].filter(x=>!available.has(x));
 if(missing.length){
  if(env.isRendering)throw Error('Faltan recursos de 04A. Importa Panem-Parte04A-Distrito2-recursos.zip.');
  return <AbsoluteFill style={{background:ink,color:paper,justifyContent:'center',alignItems:'center',textAlign:'center',padding:70,fontFamily:display,fontSize:40}}>Parte 04A: importa los recursos antes de renderizar.</AbsoluteFill>;
 }
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
  <div style={{...at(0,0,720,1280),transformOrigin:'0 0',transform:'scale('+Math.min(width/720,height/1280)+')',overflow:'hidden'}}>
   <Sequence name="Fragmentación / distrito 1" from={0} durationInFrames={316}><Luxury/></Sequence>
   <Sequence name="Distrito 2 / construcción" from={316} durationInFrames={152}><Construction/></Sequence>
   <Captions/>
  </div>
  <Audio src={staticFile(root+plan.audio)} volume={1}/>
 </AbsoluteFill>;
};
export const editorialRevisionFragmentacionADuration=plan.from+plan.duration;
export const PanemEditorialRevisionFragmentacionA:FC=()=> <AbsoluteFill>
 <Sequence name="Apertura, origen y economía aprobados" from={0} durationInFrames={plan.from}><PanemEditorialRevisionEconomiaC/></Sequence>
 <Sequence name="Parte 04A" from={plan.from} durationInFrames={plan.duration}><PanemEditorialFragmentacionA/></Sequence>
</AbsoluteFill>;
