import type {FC, ReactNode, CSSProperties} from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, getStaticFiles, useRemotionEnvironment} from 'remotion';
import plan from './origin-chapter.json';

const ink='#111414',paper='#E7DDC6',gold='#BD9B65',red='#8D1C1C';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif',mono='"Courier New",monospace';
const root='brands/axl-rivera/projects/panem-sistema-de-poder/artwork/';
const assets=['capitol','capital-detail','industrial-wide','workers','industry','paper'] as const;
type Asset=typeof assets[number];
type SceneProps={duration:number};
const fill:CSSProperties={position:'absolute',inset:0};
const at=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease=(n:number)=>1-Math.pow(1-Math.min(1,Math.max(0,n)),3);

const Shot:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...fill,overflow:'hidden',background:light?paper:ink,color:light?ink:paper,fontFamily:display}}>{children}</div>;
const Plate:FC<{name:Asset;duration:number;rect?:[number,number,number,number];position?:string;zoom?:number;filter?:string;style?:CSSProperties}>=({name,duration,rect=[0,0,720,1280],position='50% 50%',zoom=.08,filter,style})=>{
  const frame=useCurrentFrame();
  return <div style={{...at(...rect),overflow:'hidden',...style}}>
    <Img src={staticFile(root+name+'.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:position,scale:interpolate(frame,[0,Math.max(1,duration-1)],[1,1+zoom],clamp),transformOrigin:position,filter}}/>
  </div>;
};
const GrainShade:FC<{light?:boolean}>=({light=false})=><div style={{...fill,background:light?'linear-gradient(180deg,rgba(231,221,198,0),rgba(231,221,198,.28))':'linear-gradient(180deg,rgba(17,20,20,.42),transparent 27%,rgba(17,20,20,.18) 42%,#111414 95%)',pointerEvents:'none'}}/>;
const Folio:FC<{index:string;label:string;light?:boolean}>=({index,label,light=false})=><div style={{...at(54,53,612),fontFamily:mono,fontSize:19,color:light?ink:paper,letterSpacing:.7}}>
  CAPÍTULO 02 / {index} · {label}
  <div style={{height:1,background:light?ink:gold,marginTop:12}}/>
</div>;
const Note:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...at(54,1118,612),fontFamily:mono,fontSize:19,lineHeight:1.35,color:light?ink:paper}}>{children}</div>;
const Text:FC<{children:ReactNode;y:number;size:number;delay?:number;light?:boolean;accent?:boolean;x?:number;w?:number}>=({children,y,size,delay=0,light=false,accent=false,x=54,w=612})=>{
  const frame=useCurrentFrame(),p=ease((frame-delay)/18);
  return <div style={{...at(x,y,w),fontSize:size,lineHeight:1.02,fontWeight:800,color:accent?(light?red:gold):light?ink:paper,opacity:p,translate:'0 '+(14*(1-p))+'px',letterSpacing:-.5}}>{children}</div>;
};
const Rule:FC<{y:number;delay?:number;light?:boolean;w?:number}>=({y,delay=0,light=false,w=612})=>{
  const frame=useCurrentFrame();return <div style={{...at(54,y,w*ease((frame-delay)/25),5),background:light?red:gold}}/>;
};

const Relato:FC<SceneProps>=({duration})=><Shot>
  <Plate name="capitol" duration={duration} position="48% 28%" filter="saturate(.75)"/>
  <GrainShade/><Folio index="01" label="EL RELATO"/>
  <div style={{...at(58,570,278,172),background:ink,border:'1px solid '+gold,rotate:'-4deg',boxShadow:'0 14px 20px #0008',padding:20}}>
    <div style={{fontFamily:mono,color:gold,fontSize:20}}>PROCEDENCIA</div>
    <div style={{height:2,background:gold,margin:'12px 0'}}/>
    <div style={{fontSize:38,fontWeight:800,lineHeight:1.05}}>VERSIÓN<br/>OFICIAL</div>
  </div>
  <Text y={800} size={79} delay={12}>¿QUIÉN CUENTA<br/>LA HISTORIA?</Text>
  <Rule y={996} delay={34} w={242}/>
  <Note>EL PASADO CONTADO POR EL CAPITOLIO</Note>
</Shot>;

const Crisis:FC<SceneProps>=({duration})=>{
  const f=useCurrentFrame();
  const tags=['CATÁSTROFES','CRISIS AMBIENTALES','GUERRAS POR RECURSOS'];
  return <Shot light>
    <Plate name="paper" duration={duration} zoom={0}/>
    <Plate name="industrial-wide" duration={duration} rect={[0,0,720,662]} position="48% 46%" filter="grayscale(.6) sepia(.12)"/>
    <div style={{...at(0,510,720,155),background:'linear-gradient(180deg,transparent,#111414a0)'}}/>
    <Folio index="02" label="ANTES DE PANEM"/>
    <div style={{...at(0,635,720,645),background:paper,clipPath:'polygon(0 2%,13% 4%,24% 1%,41% 3%,52% 0,69% 2%,83% 4%,100% 1%,100% 100%,0 100%)'}}/>
    <Text y={689} size={58} light>UN CONTINENTE<br/>TRANSFORMADO</Text>
    {tags.map((s,i)=>{
      const p=ease((f-[45,106,170][i])/22),y=844+i*80;
      return <div key={s} style={{...at(54,y,612,76),opacity:p}}>
        <div style={{width:612*p,height:2,background:red}}/>
        <div style={{fontFamily:mono,color:red,fontSize:18,marginTop:9}}>0{i+1}</div>
        <div style={{...at(49,16,557),fontSize:34,fontWeight:800,color:ink}}>{s}</div>
      </div>;
    })}
    <Note light>ANTIGUA NORTEAMÉRICA · SEGÚN EL RELATO OFICIAL</Note>
  </Shot>;
};

const Trece:FC<SceneProps>=({duration})=>{
  const f=useCurrentFrame();
  return <Shot light>
    <Plate name="paper" duration={duration} zoom={0}/>
    <Plate name="capital-detail" duration={duration} rect={[0,0,720,420]} position="52% 36%" style={{borderBottom:'7px solid '+red}}/>
    <Folio index="03" label="FUNDACIÓN"/>
    <Text y={465} size={53} light>UNA CAPITAL</Text>
    <Text y={535} size={132} light accent delay={8}>13</Text>
    <Text y={672} size={61} light delay={16}>DISTRITOS</Text>
    <div style={{...at(54,778,612,280),display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:10}}>
      {Array.from({length:13},(_,i)=>{
        const p=ease((f-24-i*3)/12);
        return <div key={i} style={{border:'1px solid '+ink,background:i===12?red:'rgba(17,20,20,.07)',color:i===12?paper:ink,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:mono,fontSize:32,opacity:p,translate:'0 '+(10*(1-p))+'px'}}>{String(i+1).padStart(2,'0')}</div>;
      })}
    </div>
    <Note light>ORGANIZACIÓN INICIAL · ESQUEMA, NO MAPA</Note>
  </Shot>;
};

const Guerra:FC<SceneProps>=({duration})=><Shot>
  <Plate name="workers" duration={duration} position="38% 36%" filter="saturate(.55) contrast(1.12)" zoom={.1}/>
  <div style={{...fill,background:'linear-gradient(180deg,#11141444,transparent 27%,#11141433 45%,#111414 94%)'}}/>
  <div style={{...at(-40,655,810,12),background:red,rotate:'-6deg'}}/>
  <Folio index="04" label="RUPTURA"/>
  <Text y={760} size={103} delay={10}>LOS DÍAS<br/>OSCUROS</Text>
  <Rule y={1001} delay={30} w={310}/>
  <Text y={1031} size={40} accent delay={34}>GUERRA CIVIL</Text>
  <Note>UNA REBELIÓN CONTRA EL ORDEN EXISTENTE</Note>
</Shot>;

const Tratado:FC<SceneProps>=({duration})=>{
  const f=useCurrentFrame(),p=ease((f-10)/32),q=ease((f-122)/26);
  return <Shot light>
    <Plate name="paper" duration={duration} zoom={0}/>
    <div style={{...at(0,0,720,10),background:red}}/>
    <Folio index="05" label="NUEVO ORDEN" light/>
    <Plate name="capital-detail" duration={duration} rect={[54,147,612,290]} position="50% 38%" filter="grayscale(.5)" style={{border:'1px solid '+ink}}/>
    <div style={{...at(69,387,580,318),background:paper,boxShadow:'0 10px 20px #0004',rotate:'-2deg',opacity:p,padding:23}}>
      <div style={{fontFamily:mono,color:red,fontSize:19}}>REGISTRO DEL RELATO OFICIAL</div>
      <div style={{height:2,background:ink,margin:'14px 0'}}/>
      <div style={{display:'flex',alignItems:'baseline',gap:24}}>
        <span style={{fontSize:112,fontWeight:900,lineHeight:1}}>13</span>
        <span style={{fontWeight:800,fontSize:39,lineHeight:1.05}}>DESTRUCCIÓN<br/>ANUNCIADA</span>
      </div>
      <div style={{fontSize:21,fontFamily:mono,marginTop:8}}>AFIRMACIÓN DEL CAPITOLIO</div>
    </div>
    <div style={{...at(54,753,612,316),borderTop:'5px solid '+red,opacity:q,translate:'0 '+(14*(1-q))+'px'}}>
      <div style={{fontFamily:mono,fontSize:21,letterSpacing:1.5,color:red,marginTop:15}}>EL NUEVO ORDEN</div>
      <div style={{fontSize:82,fontWeight:900,lineHeight:1.01,marginTop:19}}>TRATADO DE<br/>LA TRAICIÓN</div>
    </div>
    <Note light>SÍNTESIS EDITORIAL · NO DOCUMENTO CANÓNICO</Note>
  </Shot>;
};

const Ritual:FC<SceneProps>=({duration})=>{
  const f=useCurrentFrame(),p=ease((f-84)/25);
  return <Shot>
    <Plate name="capitol" duration={duration} position="52% 23%" filter="saturate(.65)"/>
    <div style={{...fill,background:'linear-gradient(180deg,#11141455,transparent 25%,#111414c0 60%,#111414 95%)'}}/>
    <Folio index="06" label="MEMORIA Y PODER"/>
    <Text y={607} size={64} delay={8}>LOS JUEGOS<br/>DEL HAMBRE</Text>
    <Rule y={773} delay={22} w={380}/>
    <Text y={805} size={46} accent delay={28}>UN RITUAL ANUAL</Text>
    <div style={{...at(54,949,612,122),borderTop:'1px solid '+gold,paddingTop:25,opacity:p,display:'flex',alignItems:'center',justifyContent:'space-between',gap:10}}>
      <div style={{fontSize:32,fontWeight:800}}>PASADO</div>
      <svg width={150} height={32} viewBox="0 0 150 32"><path d={'M0 16 H'+(137*p)} stroke={gold} strokeWidth={3}/><path d="M130 6L145 16L130 26" stroke={gold} fill="none" strokeWidth={3} opacity={p}/></svg>
      <div style={{fontSize:32,fontWeight:800}}>AUTORIDAD</div>
    </div>
    <Note>UNA HISTORIA REPETIDA PARA JUSTIFICAR EL PRESENTE</Note>
  </Shot>;
};
const views:Record<string,FC<SceneProps>>={relato:Relato,origen:Crisis,trece:Trece,'dias-oscuros':Guerra,tratado:Tratado,ritual:Ritual};
export const originDuration=plan.durationInFrames;

/** Capítulo real en preproducción; no hay voz ni sincronía final. */
export const PanemOrigin:FC=()=>{
  const {width,height}=useVideoConfig(),env=useRemotionEnvironment();
  const available=new Set(getStaticFiles().map(f=>f.name));
  const missing=assets.filter(name=>!available.has(root+name+'.jpg'));
  if(missing.length){
    if(env.isRendering)throw Error('Faltan recursos del capítulo Origen.');
    return <AbsoluteFill style={{background:ink,color:paper,alignItems:'center',justifyContent:'center',fontSize:48}}>Ejecuta npm run panem:check</AbsoluteFill>;
  }
  const scale=Math.min(width/720,height/1280);
  return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
    <div style={{position:'absolute',width:720,height:1280,transformOrigin:'0 0',transform:'scale('+scale+')',overflow:'hidden'}}>
      {plan.scenes.map(scene=>{
        const View=views[scene.id];
        return <Sequence key={scene.id} name={scene.label} from={scene.from} durationInFrames={scene.duration}><View duration={scene.duration}/></Sequence>;
      })}
      <div style={{...at(0,1220,720,60),background:ink,color:paper,fontFamily:mono,fontSize:16,display:'flex',alignItems:'center',justifyContent:'center',letterSpacing:.3}}>PREVISUALIZACIÓN SIN VOZ · TIEMPOS PROVISIONALES</div>
    </div>
  </AbsoluteFill>;
};
