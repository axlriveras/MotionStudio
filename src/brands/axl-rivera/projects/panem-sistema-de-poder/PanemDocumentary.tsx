import type {FC, CSSProperties} from 'react';
import {AbsoluteFill, Sequence, Img, staticFile, getStaticFiles, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {PanemHybridOpening} from './PanemHybridOpening';
import {Audio, Video} from '@remotion/media';
import motionReview from './motion-review-cues.json';
import timelineData from './documentary-timeline.json';
import readiness from './documentary-release-readiness.json';
import characterReferences from './character-reference-map.json';
import referenceWindows from './private-reference-inserts.json';
import {CinematicShot,CinematicGrade,type CameraMove} from '../../../../shared/cinematic/motion';
import {NativePanemGraphic,hasNative} from './PanemNativeGraphics';
import {CinematicPanemGraphic,hasCinematic} from './PanemCinematicGraphics';
type CharacterReference={path:string;label:string;film:string;credit:string;rights:string};
const refByShot:Record<string,CharacterReference>=characterReferences;

type Cue={text:string;startMs:number;endMs:number};
type Chapter={number:number;title:string;slug:string;from:number;duration:number;audio:string|null;captions:Cue[];timing:string};
const timeline:Omit<typeof timelineData,'chapters'>&{chapters:Chapter[]}=timelineData;


const root='brands/axl-rivera/projects/panem-sistema-de-poder/';
const ink='#111414',paper='#E7DDC6',gold='#BD9B65',red='#8D1C1C';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',mono='"Courier New",monospace';
const fill:CSSProperties={position:'absolute',inset:0};
const at=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const progress=(f:number,d:number=24)=>1-Math.pow(1-Math.min(1,Math.max(0,f/d)),3);
type Shot=typeof timeline.shots[number];

const DataGraphic:FC<{shot:Shot}>=({shot})=>{
 const f=useCurrentFrame();
 const block:CSSProperties={...at(54,795,612,246),display:'grid',gap:10};
 if(shot.layout==='districts'||shot.layout==='tributes'){
   const n=shot.layout==='districts'?13:24;
   return <div style={{...block,gridTemplateColumns:'repeat('+(shot.layout==='districts'?5:6)+',1fr)'}}>
     {Array.from({length:n},(_,i)=><div key={i} style={{opacity:progress(f-12-i*2,12),border:'1px solid '+gold,background:shot.layout==='districts'&&i===12?red:'rgba(17,20,20,.85)',display:'flex',justifyContent:'center',alignItems:'center',fontSize:28,fontFamily:mono,color:paper}}>{String(shot.layout==='tributes'?Math.floor(i/2)+1:i+1).padStart(2,'0')}</div>)}
   </div>;
 }
 if(shot.layout==='tickets'){
   return <div style={{...block,gridTemplateColumns:'1fr 1fr',gap:24}}>
     {[20,5].map((n,i)=><div key={n} style={{borderTop:'3px solid '+(i?gold:red),padding:10,background:'#111414e8'}}>
       <div style={{fontSize:58,fontWeight:900,color:i?gold:paper}}>{n}</div><div style={{fontSize:20,fontFamily:mono}}>{i?'SIN TESELAS':'KATNISS'}</div>
       <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:5,marginTop:12}}>{Array.from({length:n},(_,j)=><div key={j} style={{height:17,background:i?gold:paper,opacity:progress(f-j*2,12)}}/>)}</div>
     </div>)}
   </div>;
 }
 if(shot.layout==='age'){
   return <div style={{...block,display:'flex',gap:10,alignItems:'end'}}>
      {Array.from({length:7},(_,i)=><div key={i} style={{flex:1,textAlign:'center',fontFamily:mono,fontSize:22}}>
        <div style={{height:20*(i+1)*progress(f-i*4,20),background:gold,marginBottom:12}}/><div>{i+1}</div><div style={{fontSize:16,opacity:.8,marginTop:5}}>{12+i}</div>
      </div>)}
   </div>;
 }
 if(shot.layout==='flow'||shot.layout==='signal'){
   const p=progress(f-12,30);
   const terms:Record<string,[string,string]>={'economia/distribucion':['PRODUCCIÓN','DISTRIBUCIÓN'],'fragmentacion/comunidades':['CONDICIONES','INCENTIVOS'],'informacion/opinion':['CREENCIAS','AUTORIDAD'],'cierre/trabajo':['DISTRITOS','CAPITOLIO'],'origen/ritual':['PASADO','AUTORIDAD'],'informacion/edicion':['HECHO','RELATO'],'informacion/repeticion':['RITUAL','MEMORIA']};
   const pair=terms[shot.id]??['CAUSA','EFECTO'];
   return <div style={{...at(54,873,612,122),display:'flex',alignItems:'center',gap:12,opacity:p,background:'#111414dc',borderTop:'1px solid '+gold,padding:'12px 14px',boxSizing:'border-box'}}>
     <div style={{flex:1,fontSize:26,fontWeight:800,textAlign:'center'}}>{pair[0]}</div><svg width={100} height={30} viewBox="0 0 100 30"><path d={'M0 15H'+(85*p)} stroke={gold} strokeWidth={3}/><path d="M78 5L93 15L78 25" fill="none" stroke={gold} strokeWidth={3} opacity={p}/></svg><div style={{flex:1,fontSize:26,fontWeight:800,textAlign:'center'}}>{pair[1]}</div>
   </div>;
 }
 return null;
};
const EditorialShot:FC<{shot:Shot;available:boolean;preview:boolean;reference?:CharacterReference;native?:boolean;cinematic?:boolean}>=({shot,available,preview,reference,native=false,cinematic=false})=>{
 const f=useCurrentFrame(),p=progress(f,20),graphic=['districts','tributes','tickets','age','flow','signal'].includes(shot.layout),archive=shot.layout==='archive';
 const photoHeight=graphic?690:archive?780:1280;
 const longestWord=Math.max(...shot.title.split(/\s+/).map(w=>w.length));
 const titleSize=Math.min(graphic?54:shot.title.length>29?60:70,Math.floor(580/Math.max(1,longestWord)/.67));
 const chapter=timeline.chapters.find(c=>c.number===shot.chapter)!;
 // Official promotional images are optional editorial identifiers for private review only.
 const window: {from:number;to:number}|undefined=(referenceWindows as Record<string,{from:number;to:number}>)[shot.id];
 if(cinematic&&reference&&window&&f>=window.from&&f<window.to){
   const v=progress(f-window.from,12);
   return <AbsoluteFill style={{background:'#141715',color:paper,fontFamily:display,overflow:'hidden'}}>
     <AbsoluteFill style={{opacity:.13,filter:'blur(28px)',transform:'scale(1.12)'}}><Img src={staticFile(root+reference.path)} style={{width:'100%',height:'100%',objectFit:'cover'}}/></AbsoluteFill>
     <div style={{...at(48,52,624),fontFamily:mono,fontSize:18,color:gold,letterSpacing:1}}>PANEM / REFERENCIA DE PERSONAJE</div>
     <div style={{...at(68,130,584,800),display:'flex',alignItems:'center',justifyContent:'center',opacity:.85+.15*v,transform:'scale('+(.975+.025*v)+')'}}>
       <Img src={staticFile(root+reference.path)} alt={reference.label+' — cartel promocional'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>
     </div>
     <div style={{...at(48,940,624),fontSize:48,fontWeight:800,lineHeight:1.02}}>{reference.label}</div>
     <div style={{...at(48,1002,624),fontFamily:mono,fontSize:17,color:gold,lineHeight:1.3}}>CARTEL PROMOCIONAL · {reference.credit}<br/>REVISIÓN PRIVADA / DERECHOS PENDIENTES</div>
   </AbsoluteFill>;
 }
 if(cinematic&&hasCinematic(shot.id))return <CinematicPanemGraphic id={shot.id}/>;
 if(native&&hasNative(shot.id))return <NativePanemGraphic id={shot.id}/>;
 // V7 leaves the photography full bleed; the narration captions remain on top at chapter level.
 if(cinematic&&available){
   const move:CameraMove=shot.duration<90?'static':shot.id==='fragmentacion/cerca'?'push':archive?'pull':shot.chapter%2===0?'pan-left':'pan-right';
   const label=shot.id==='fragmentacion/cerca'?'DISTRITO 12 / PERÍMETRO':shot.id==='economia/carbon'?'DISTRITO 12 / CARBÓN':shot.callout;
   return <AbsoluteFill style={{overflow:'hidden',background:ink,color:paper,fontFamily:display}}>
     <CinematicGrade contrast={1.02} saturation={.92} vignette={.08}><CinematicShot layers={[{src:staticFile(root+shot.path),depth:1}]} move={move} frames={shot.duration} intensity={.65}/></CinematicGrade>
     <AbsoluteFill style={{pointerEvents:'none',background:'linear-gradient(180deg,#0a0c0bb5 0%,transparent 18%,transparent 78%,#0a0c0bd0 100%)'}}/>
     <div style={{...at(48,53,624),fontSize:23,fontWeight:800,letterSpacing:1,textShadow:'0 2px 6px #000'}}>{label.toUpperCase()}</div>
     <div style={{...at(48,87,624),fontSize:16,fontFamily:mono,letterSpacing:.5,textShadow:'0 2px 6px #000'}}>RECREACIÓN CONCEPTUAL · REVISIÓN</div>
   </AbsoluteFill>;
 }
 const motion:CameraMove=shot.duration<90?'static':archive?'static':shot.chapter%2===0?'pan-left':'pull';
 return <div style={{...fill,background:ink,color:paper,fontFamily:display,overflow:'hidden'}}>
   {available?<div style={{...at(0,0,720,photoHeight),overflow:'hidden'}}>
     {native?<CinematicGrade contrast={1.03} saturation={.91}><CinematicShot layers={[{src:staticFile(root+shot.path),depth:1}]} move={motion} intensity={.65} frames={shot.duration}/></CinematicGrade>:<Img src={staticFile(root+shot.path)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 40%',scale:interpolate(f,[0,Math.max(1,shot.duration-1)],[1,1.075],clamp)}}/>}
   </div>:<div style={{...at(0,0,720,photoHeight),background:'radial-gradient(ellipse at 45% 30%,#4a4235,#111414 78%)',display:'flex',justifyContent:'center',alignItems:'center',padding:58,boxSizing:'border-box'}}>
     {!reference&&<div style={{maxWidth:550,textAlign:'left',borderLeft:'4px solid '+gold,paddingLeft:22,fontFamily:mono}}><div style={{fontSize:21,color:gold,marginBottom:14}}>PLACA PENDIENTE / {shot.id.toUpperCase()}</div><div style={{fontSize:29,lineHeight:1.35,color:paper}}>{shot.brief}</div></div>}
   </div>}
   <div style={{...fill,background:graphic?'linear-gradient(180deg,#11141455,transparent 32%,#111414 62%)':archive?'linear-gradient(180deg,#11141455,transparent 30%,#111414 72%)':'linear-gradient(180deg,#11141455,transparent 32%,#111414b0 64%,#111414 97%)',pointerEvents:'none'}}/>
   {reference&&<div style={{...at(graphic?204:165,graphic?126:145,graphic?312:390,graphic?420:548),opacity:p,scale:.98+.02*p,background:'#111414',border:'1px solid '+gold,boxShadow:'0 12px 28px #0009',padding:8,boxSizing:'border-box',display:'flex',flexDirection:'column',alignItems:'center'}}>
     <Img src={staticFile(root+reference.path)} alt={reference.label+' — cartel promocional de '+reference.film} style={{width:'100%',flex:1,minHeight:0,objectFit:'contain'}}/>
     <div style={{fontFamily:mono,fontSize:15,lineHeight:1.2,color:paper,textAlign:'center',paddingTop:8}}>CARTEL PROMOCIONAL · LIONSGATE<br/>{reference.label}</div>
   </div>}
   <div style={{...at(54,50,612),fontSize:17,fontFamily:mono,color:paper,letterSpacing:.7}}>CAPÍTULO {String(chapter.number).padStart(2,'0')} / {chapter.title.toUpperCase()}<div style={{height:1,background:gold,marginTop:10}}/></div>
   <div style={{...at(54,graphic?557:archive?730:800,612),opacity:p,translate:'0 '+(18*(1-p))+'px',fontSize:titleSize,lineHeight:1.02,fontWeight:900,letterSpacing:-.5,overflowWrap:'break-word'}}>{shot.title}</div>
   <div style={{...at(54,graphic?749:archive?965:1030,230*p,5),background:red}}/>
   <DataGraphic shot={shot}/>
   <div style={{...at(54,1085,612),fontSize:25,lineHeight:1.2,fontWeight:700,color:gold,opacity:p}}>{shot.callout}</div>
   {preview&&<div style={{...at(0,1220,720,60),background:ink,color:paper,fontFamily:mono,fontSize:16,display:'flex',alignItems:'center',justifyContent:'center'}}>REVISIÓN · {chapter.timing==='aligned-audio'?'VOZ ALINEADA':chapter.timing.startsWith('observed-')?'VOZ REAL · REVISIÓN PENDIENTE':'TIEMPOS PROVISIONALES'} · {available?'PLACA DISPONIBLE':'RECURSO PENDIENTE'}</div>}
 </div>;
};
const ChapterCaptions:FC<{cues:Cue[]}>=({cues})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),ms=f*1000/fps;
 const cue=cues.find(c=>c.startMs<=ms&&ms<c.endMs);
 if(!cue)return null;
 return <div style={{...at(45,1145,630,75),display:'flex',justifyContent:'center',alignItems:'center',pointerEvents:'none'}}>
  <div style={{background:'#111414ee',borderBottom:'3px solid '+gold,color:'#f7f0e1',fontFamily:'Arial,sans-serif',fontWeight:600,fontSize:28,lineHeight:1.14,textAlign:'center',padding:'7px 14px',maxWidth:630,whiteSpace:'pre-line'}}>{cue.text}</div>
 </div>;
};
export const documentaryDuration=timeline.durationInFrames;
export const PanemDocumentary:FC<{preview:boolean;score:boolean;native?:boolean;localReferences?:boolean;cinematic?:boolean;hideVisuals?:boolean}>=({preview,score,native=false,localReferences=false,cinematic=false,hideVisuals=false})=>{
 const {width,height}=useVideoConfig();
 const available=new Set(getStaticFiles().map(x=>x.name));
 const scale=Math.min(width/720,height/1280);
 const hasScore=available.has(root+'audio/score.wav');
 const missing=timeline.shots.filter(s=>!available.has(root+s.path));
 const voicesReady=timeline.chapters.every(c=>c.audio&&available.has(root+c.audio)&&c.timing==='aligned-audio'&&c.captions.length>0);
 if(native&&!preview)throw Error('V6/V7 son revisiones nativas, no una entrega final.');
 if(cinematic&&(!native||!preview))throw Error('La revisión cinematográfica exige native y preview.');
 if(!preview&&(!readiness.readyForCandidate||timeline.status!=='aligned-review'||missing.length||!voicesReady||!score||!hasScore))throw Error('Panem no cumple los requisitos para render de candidato: faltan activos, voz alineada o revisión de sonido/arte.');
 return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
    {score&&hasScore&&<Audio src={staticFile(root+'audio/score.wav')} volume={0.38}/>}
    <Sequence name="01 — Apertura aprobada" from={0} durationInFrames={timeline.openingFrames}><PanemHybridOpening narration={true} captions={true}/></Sequence>
    {timeline.chapters.map(c=><Sequence key={c.number} name={String(c.number).padStart(2,'0')+' — '+c.title} from={c.from} durationInFrames={c.duration}>
      {!hideVisuals&&<div style={{position:'absolute',width:720,height:1280,transformOrigin:'0 0',transform:'scale('+scale+')',overflow:'hidden'}}>
        {timeline.shots.filter(s=>s.chapter===c.number).map(shot=><Sequence key={shot.id} name={shot.title} from={shot.chapterFrom} durationInFrames={shot.duration}><EditorialShot shot={shot} available={available.has(root+shot.path)} preview={preview} native={native} cinematic={cinematic} reference={preview&&(!native||localReferences)&&refByShot[shot.id]&&available.has(root+refByShot[shot.id].path)?refByShot[shot.id]:undefined}/></Sequence>)}
        {c.captions.length>0&&<ChapterCaptions cues={c.captions}/>}
        {preview&&!native&&motionReview.clips.filter(clip=>clip.from>=c.from&&clip.to<=c.from+c.duration&&available.has(clip.file.slice('public/'.length))).map(clip=><Sequence key={clip.id} name={'Motion review — '+clip.id} from={clip.from-c.from} durationInFrames={clip.frames}>
          <AbsoluteFill style={{background:ink}}><Video src={staticFile(clip.file.slice('public/'.length))} volume={0} style={{width:'100%',height:'100%',objectFit:'cover'}}/></AbsoluteFill>
        </Sequence>)}
      </div>}
      {c.audio&&available.has(root+c.audio)&&<Audio src={staticFile(root+c.audio)} volume={1}/>}
    </Sequence>)}
 </AbsoluteFill>;
};
