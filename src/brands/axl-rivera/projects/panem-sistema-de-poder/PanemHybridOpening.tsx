import type {FC, ReactNode, CSSProperties} from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, getStaticFiles, useRemotionEnvironment, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {OpeningCaptions} from './OpeningCaptions';

const base='brands/axl-rivera/projects/panem-sistema-de-poder/';
const mockingjayReference=base+'references/mockingjay-2012.jpg';
const artworkNames=['capitol','capital-detail','workers','industry','industrial-wide','district-collage','paper'] as const;
const ink='#111414',paper='#E7DDC6',red='#8D1C1C',gold='#BD9B65';
const display='"Arial Narrow","Liberation Sans Narrow",Arial,sans-serif';
const mono='"Courier New",monospace';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease=(v:number)=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3);
type Artwork='capitol'|'capital-detail'|'workers'|'industry'|'industrial-wide'|'district-collage'|'paper';
type Box={x:number;y:number;w:number;h:number};
const fill:CSSProperties={position:'absolute',inset:0};
const abs=(x:number,y:number,w?:number,h?:number):CSSProperties=>({position:'absolute',left:x,top:y,width:w,height:h});
const image=(name:Artwork)=>staticFile(base+'artwork/'+name+'.jpg');

const Shot:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...fill,overflow:'hidden',background:light?paper:ink,color:light?ink:paper,fontFamily:display}}>{children}</div>;

const Photo:FC<{name:Artwork;box:Box;frames:number;zoom?:number;position?:string;clip?:string;style?:CSSProperties}>=({name,box,frames,zoom=.075,position='50% 50%',clip,style})=>{
  const f=useCurrentFrame();
  const scale=interpolate(f,[0,Math.max(1,frames-1)],[1,1+zoom],clamp);
  return <div style={{...abs(box.x,box.y,box.w,box.h),overflow:'hidden',clipPath:clip,...style}}>
    <Img src={image(name)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:position,scale,transformOrigin:position}}/>
  </div>;
};
const Shade:FC<{style?:CSSProperties}>=({style})=><div style={{...fill,background:'linear-gradient(180deg,rgba(17,20,20,.1) 0%,rgba(17,20,20,0) 38%,rgba(17,20,20,.96) 100%)',pointerEvents:'none',...style}}/>;
const Header:FC<{n:string;label:string;light?:boolean}>=({n,label,light=false})=><div style={{...abs(54,50,612),fontSize:19,fontFamily:mono,letterSpacing:1.2,color:light?ink:paper,textShadow:light?'none':'0 1px 6px #000,0 0 8px #000'}}>
  {n} / {label}<div style={{height:1,background:light?ink:paper,marginTop:12}}/>
</div>;
const Footer:FC<{children:ReactNode;light?:boolean}>=({children,light=false})=><div style={{...abs(54,1230,612),fontSize:17,fontFamily:mono,letterSpacing:.6,color:light?ink:paper}}>{children}</div>;
const Heading:FC<{lines:string[];top:number;size:number;delay?:number;step?:number;light?:boolean;left?:number;maxWidth?:number}>=({lines,top,size,delay=0,step=size,light=false,left=54,maxWidth=612})=>{
  const f=useCurrentFrame();
  return <div style={{...abs(left,top,maxWidth),fontFamily:display,fontWeight:800,fontSize:size,lineHeight:1,color:light?ink:paper}}>
    {lines.map((line,i)=>{const p=ease((f-delay-i*6)/14);return <div key={i} style={{height:step,opacity:p,transform:'translateY('+(-17*(1-p))+'px)',whiteSpace:'nowrap'}}>{line}</div>;})}
  </div>;
};
const Rule:FC<{x:number;y:number;width:number;delay:number;height?:number;color?:string}>=({x,y,width,delay,height=6,color=red})=>{
  const f=useCurrentFrame();return <div style={{...abs(x,y,width*ease((f-delay)/22),height),background:color}}/>;
};

/** Identificación editorial de la saga y revelación del tema del ensayo.
 * Incluye la ilustración original del sinsajo como referencia editorial de la saga.
 * La narración comienza en el frame 0; no se añade una intro separada.
 */
const Capital:FC=()=>{
  const f=useCurrentFrame();
  const titleOpacity=interpolate(f,[0,9,48,60],[.55,1,1,0],clamp);
  const topicOpacity=interpolate(f,[61,75],[0,1],clamp);
  return <Shot>
    <Photo name="capitol" box={{x:0,y:0,w:720,h:1280}} frames={116} position="50% 46%" zoom={.09}/>
    <div style={{...fill,background:'linear-gradient(180deg,rgba(17,20,20,.15) 0%,rgba(17,20,20,0) 29%,rgba(17,20,20,.22) 43%,rgba(17,20,20,.91) 72%,#111414 100%)'}}/>
    <div style={{...abs(0,0,720,10),background:red}}/>
    <Header n="01" label="CINE Y SOCIEDAD"/>
    <div style={{...abs(102,178,516,502),opacity:titleOpacity,background:'radial-gradient(ellipse at center,rgba(11,12,12,.88) 0%,rgba(11,12,12,.68) 48%,rgba(11,12,12,0) 74%)',pointerEvents:'none'}}/>
    <div style={{...abs(151,245,418,366),opacity:titleOpacity,scale:interpolate(f,[0,48],[.95,1.025],clamp),mixBlendMode:'screen',pointerEvents:'none'}}>
      <Img src={staticFile(mockingjayReference)} alt="Emblema del sinsajo de Los juegos del hambre" style={{width:'100%',height:'100%',objectFit:'contain'}}/>
    </div>
    <div style={{...abs(54,688,612,365),opacity:titleOpacity,transform:'translateY('+(-8*(1-titleOpacity))+'px)'}}>
      <div style={{fontFamily:mono,fontSize:22,letterSpacing:4,color:gold,marginBottom:20}}>EL UNIVERSO DE</div>
      <div style={{height:2,width:612,background:gold,opacity:.8,marginBottom:22}}/>
      <div style={{fontFamily:display,fontWeight:900,fontSize:85,lineHeight:1.04,letterSpacing:-1.8,color:paper,textShadow:'0 2px 16px rgba(0,0,0,.45)',whiteSpace:'nowrap'}}>LOS JUEGOS</div>
      <div style={{fontFamily:display,fontWeight:900,fontSize:85,lineHeight:1.04,letterSpacing:-1.8,color:paper,textShadow:'0 2px 16px rgba(0,0,0,.45)',whiteSpace:'nowrap'}}>DEL HAMBRE</div>
      <div style={{width:240,height:5,background:red,marginTop:22,transformOrigin:'left center',scale:ease(f/24)+' 1'}}/>
    </div>
    <div style={{...abs(54,720,612,350),opacity:topicOpacity,transform:'translateY('+16*(1-topicOpacity)+'px)'}}>
      <div style={{fontFamily:mono,color:gold,fontSize:22,letterSpacing:3}}>UNA CONTRADICCIÓN</div>
      <div style={{fontFamily:display,fontSize:152,fontWeight:900,lineHeight:1.03,letterSpacing:-4,marginTop:14}}>PANEM</div>
      <div style={{height:5,width:240,background:red,marginTop:16}}/>
      <div style={{fontSize:40,fontWeight:700,marginTop:19,letterSpacing:-.6}}>El sistema de poder.</div>
    </div>
  </Shot>;
};

const Dependency:FC=()=>{
  const f=useCurrentFrame(),p=ease((f-12)/30);
  return <Shot>
    <Photo name="capital-detail" box={{x:0,y:0,w:720,h:677}} frames={62} position="58% 43%"/>
    <Photo name="industry" box={{x:0,y:630,w:720,h:650}} frames={62} position="45% 55%" clip="polygon(0 11%,100% 0,100% 100%,0 100%)"/>
    <svg style={fill} width={720} height={1280}><path d="M0 702L720 630" stroke={red} strokeWidth={8}/></svg>
    <Shade/><Header n="02" label="DEPENDENCIA MATERIAL"/>
    <div style={{...abs(48,330,480,78),background:ink}}/>
    <Heading lines={['EL CAPITOLIO']} top={340} size={53}/>
    <div style={{...abs(48,929,624,210),background:ink}}/>
    <Heading lines={['DEPENDE DE','LOS DISTRITOS']} top={945} size={67} delay={15} step={80}/>
    <svg style={fill} width={720} height={1280}>
      <path d={'M602 432V'+(432+360*p)} stroke={gold} strokeWidth={4}/>
      {p>.97&&<path d="M584 774L602 798L620 774" fill="none" stroke={gold} strokeWidth={4}/>}
    </svg>
  </Shot>;
};

const Resources:FC=()=>{
  const f=useCurrentFrame();
  return <Shot>
    <Photo name="industrial-wide" box={{x:0,y:0,w:720,h:685}} frames={158} position="52% 50%"/>
    <Shade style={{height:685,background:'linear-gradient(180deg,rgba(17,20,20,.2),rgba(17,20,20,0) 40%,rgba(17,20,20,.45))'}}/>
    <Header n="03" label="RECURSOS"/>
    <Photo name="paper" box={{x:0,y:580,w:720,h:700}} frames={158} zoom={0} clip="polygon(0 4%,9% 3%,17% 5%,26% 3%,34% 4%,42% 2%,51% 3%,58% 1%,66% 4%,75% 2%,85% 4%,94% 2%,100% 3%,100% 100%,0 100%)"/>
    <Heading lines={['LO QUE SOSTIENE','A PANEM']} top={640} size={62} step={68} light/>
    {[['11','ALIMENTOS'],['05','ENERGÍA'],['03','TECNOLOGÍA']].map(([n,s],i)=>{
      const p=ease((f-[9,39,78][i])/12),y=837+i*94;
      return <div key={n} style={{...abs(54,y,612,94),opacity:p}}>
        <div style={{width:612*p,height:1,background:ink}}/>
        <div style={{...abs(2,22),fontFamily:mono,fontSize:28,color:red}}>{n}</div>
        <div style={{...abs(84+(1-p)*22,13),fontSize:46,fontWeight:800,color:ink}}>{s}</div>
      </div>;
    })}
    <Footer light>DISTRITOS / SECTORES PRODUCTIVOS</Footer>
  </Shot>;
};

const Contradiction:FC=()=> <Shot>
  <Photo name="workers" box={{x:0,y:0,w:720,h:890}} frames={159} position="37% 40%" zoom={.1}/>
  <Shade style={{height:890}}/>
  <Photo name="industry" box={{x:0,y:875,w:720,h:405}} frames={159} position="63% 50%" clip="polygon(0 14%,100% 0,100% 100%,0 100%)"/>
  <Shade/><Header n="04" label="LA CONTRADICCIÓN"/>
  <Rule x={54} y={753} width={612} delay={5}/>
  <Heading lines={['PRODUCIR','NO ES','GOBERNAR.']} top={780} size={94} step={108} delay={12}/>
  <Footer>DISTRITOS / AUTORIDAD CENTRAL</Footer>
</Shot>;

const Network:FC=()=>{
  const f=useCurrentFrame(),cx=360,cy=690,rr=241;
  return <Shot>
    <Photo name="district-collage" box={{x:0,y:0,w:720,h:1280}} frames={191} position="52% 60%"/>
    <div style={{...fill,background:'rgba(11,14,14,.69)'}}/>
    <Header n="05" label="ESTRUCTURA DE PODER"/>
    <Heading lines={['¿QUIÉN SOSTIENE','A QUIÉN?']} top={130} size={70} step={82}/>
    <svg style={fill} width={720} height={1280}>
      {Array.from({length:12},(_,i)=>{
        const angle=i*Math.PI/6-Math.PI/2,x=cx+rr*Math.cos(angle),y=cy+rr*Math.sin(angle),dx=cx-x,dy=cy-y,d=Math.hypot(dx,dy),sx=x+dx/d*28,sy=y+dy/d*28,ex=cx-dx/d*91,ey=cy-dy/d*91,p=ease((f-i*3-13)/26),q=((f-i*7)%66+66)%66/66;
        return <g key={i} opacity={p}><line x1={sx} y1={sy} x2={sx+(ex-sx)*p} y2={sy+(ey-sy)*p} stroke={gold} strokeWidth={3}/><circle cx={sx+(ex-sx)*q} cy={sy+(ey-sy)*q} r={3} fill={paper}/><circle cx={x} cy={y} r={26} stroke={paper} strokeWidth={2} fill={ink}/><text x={x} y={y+7} fontFamily={mono} fontSize={21} fill={paper} textAnchor="middle">{String(i+1).padStart(2,'0')}</text></g>;
      })}
      <circle cx={cx} cy={cy} r={90} fill={red} stroke={gold} strokeWidth={3}/>
      <text x={cx} y={cy+10} fontFamily={display} fontWeight={800} fontSize={27} textAnchor="middle" fill={paper}>CAPITOLIO</text>
    </svg>
    <Heading lines={['12 DISTRITOS','UN CENTRO DE PODER']} top={1000} size={48} step={59} delay={61}/>
    <Footer>ESQUEMA CONCEPTUAL / NO CARTOGRÁFICO</Footer>
  </Shot>;
};

const Thesis:FC=()=>{
  const f=useCurrentFrame();
  return <Shot light>
    <Photo name="paper" box={{x:0,y:0,w:720,h:1280}} frames={274} zoom={0}/>
    <Photo name="capital-detail" box={{x:0,y:0,w:720,h:536}} frames={274} position="60% 35%"/>
    <Photo name="industrial-wide" box={{x:360,y:302,w:360,h:228}} frames={274} zoom={.12} style={{rotate:'-5deg',translate:interpolate(f,[0,273],[0,-16],clamp)+'px 0'}}/>
    <div style={{...abs(0,0,720,14),background:red}}/>
    <Header n="06" label="LOS MECANISMOS DE PANEM"/>
    <Heading lines={['CÓMO SE','SOSTIENE EL PODER']} top={550} size={58} step={64} light/>
    {['ECONOMÍA','INSTITUCIONES','INFORMACIÓN'].map((s,i)=>{
      const p=ease((f-[100,130,171][i])/19),y=765+i*126;
      return <div key={s} style={{...abs(54,y,612,126),opacity:p}}>
        <div style={{width:612*p,height:3,background:red}}/>
        <div style={{...abs(2,29),fontSize:26,fontFamily:mono,color:red}}>0{i+1}</div>
        <div style={{...abs(73+15*(1-p),14),fontSize:54,color:ink,fontWeight:800}}>{s}</div>
      </div>;
    })}
    <Footer light>AXL RIVERA / ENSAYO AUDIOVISUAL</Footer>
  </Shot>;
};

/** Apertura activa; no renderizar un video de entrega con recursos ausentes. */
export const PanemHybridOpening:FC<{narration:boolean;captions:boolean}>=({narration,captions})=>{
  const {width,height}=useVideoConfig();
  const env=useRemotionEnvironment();
  const scale=Math.min(width/720,height/1280);
  const available=new Set(getStaticFiles().map(file=>file.name));
  const required=[mockingjayReference,...artworkNames.map(name=>base+'artwork/'+name+'.jpg'),...(narration?[base+'narration.mp3']:[])];
  const missing=required.filter(name=>!available.has(name));
  if(missing.length){
    if(env.isRendering)throw Error('Faltan recursos de Panem. Ejecuta npm run panem:import.');
    return <AbsoluteFill style={{background:ink,color:paper,justifyContent:'center',alignItems:'center',fontFamily:display,padding:90,textAlign:'center',gap:45}}>
      <div style={{fontSize:92,fontWeight:800}}>PANEM</div>
      <div style={{fontSize:50}}>Importa los recursos de la apertura</div>
      <div style={{fontFamily:mono,fontSize:34}}>npm run panem:studio</div>
      <div style={{fontSize:34}}>Faltan {missing.length} archivos. Reinicia Studio después de importarlos.</div>
    </AbsoluteFill>;
  }
  return <AbsoluteFill style={{background:ink,overflow:'hidden'}}>
    <div style={{position:'absolute',width:720,height:1280,transformOrigin:'0 0',transform:'scale('+scale+')',overflow:'hidden'}}>
      <Sequence name="01 — Panem" from={0} durationInFrames={116}><Capital/></Sequence>
      <Sequence name="02 — Dependencia" from={116} durationInFrames={62}><Dependency/></Sequence>
      <Sequence name="03 — Recursos" from={178} durationInFrames={158}><Resources/></Sequence>
      <Sequence name="04 — Contradicción" from={336} durationInFrames={159}><Contradiction/></Sequence>
      <Sequence name="05 — Red de poder" from={495} durationInFrames={191}><Network/></Sequence>
      <Sequence name="06 — Tesis" from={686} durationInFrames={274}><Thesis/></Sequence>
      {captions&&<OpeningCaptions/>}
    </div>
    {narration&&<Audio src={staticFile(base+'narration.mp3')} volume={1}/>}
  </AbsoluteFill>;
};
