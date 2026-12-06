import type {FC, ReactNode} from 'react';
import {AbsoluteFill, Interactive, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {progress, Texture} from '../../../../shared/editorial/motion';
import type {Theme, Word} from '../../../../shared/editorial/schema';

const ink='#141414', paper='#E4DDCB', red='#9E2226', brass='#B39A64', gray='#777872';
const serif='Georgia, "Liberation Serif", serif';
const sans='Arial, "Liberation Sans", sans-serif';
const mono='"Courier New", monospace';
const theme:Theme={background:ink,foreground:paper,accent:red,secondary:brass,muted:gray,font:sans,displayFont:serif,grain:0.27,grid:false,vignette:0};
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;

const Sheet:FC<{light?:boolean; children:ReactNode}>=({light=false,children})=><AbsoluteFill style={{backgroundColor:light?paper:ink,color:light?ink:paper,overflow:'hidden',fontFamily:sans}}>
  {children}
  <Texture theme={{...theme,background:light?paper:ink,foreground:light?ink:paper,grain:0.20}}/>
</AbsoluteFill>;

const Folio:FC<{index:string;label:string;light?:boolean}>=({index,label,light=false})=><div style={{position:'absolute',top:116,left:84,right:84,display:'flex',alignItems:'center',gap:20,color:light?ink:paper,fontSize:30,fontFamily:mono,letterSpacing:3}}>
  <span>{index}</span><div style={{height:2,background:light?ink:paper,flex:1,opacity:.55}}/><span>{label}</span>
</div>;

const Buildings:FC=()=>{
  const frame=useCurrentFrame();
  const zoom=interpolate(frame,[0,150],[1,1.10],clamp);
  return <svg viewBox="0 0 1080 1040" width="1080" height="1040" style={{position:'absolute',left:0,top:360,scale:zoom,transformOrigin:'50% 55%'}}>
    <defs>
      <pattern id="engraving" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><line x1="0" y1="0" x2="0" y2="9" stroke={paper} strokeWidth="1" opacity=".25"/></pattern>
      <pattern id="windows" width="18" height="25" patternUnits="userSpaceOnUse"><rect x="5" y="6" width="3" height="12" fill={brass} opacity=".7"/></pattern>
    </defs>
    <circle cx="540" cy="405" r="294" fill={red}/>
    {Array.from({length:13},(_,i)=><line key={i} x1="100" x2="980" y1={180+i*43} y2={180+i*43} stroke={paper} opacity=".09"/>)}
    <g fill={ink} stroke={brass} strokeWidth="2">
      <path d="M0 870V645L135 585 236 621V870Z"/>
      <path d="M188 870V481L325 414 420 481V870Z"/>
      <path d="M660 870V480L755 414 892 481V870Z"/>
      <path d="M844 870V621L945 585 1080 645V870Z"/>
      <path d="M362 870V356L450 290V228L540 172 630 228V290L718 356V870Z"/>
      <path d="M420 870V400L540 327 660 400V870Z" fill="url(#engraving)"/>
      <path d="M473 870V440H607V870Z" fill={ink}/>
      <path d="M503 870V520H577V870Z" fill="url(#windows)"/>
      <path d="M215 522H394V857H215Z" fill="url(#windows)" stroke="none"/>
      <path d="M686 522H865V857H686Z" fill="url(#windows)" stroke="none"/>
    </g>
    {Array.from({length:9},(_,i)=><path key={i} d={'M'+(80+i*48)+' 1030 L'+(470+i*17)+' 870 M'+(1000-i*48)+' 1030 L'+(610-i*17)+' 870'} stroke={brass} opacity=".38" fill="none" strokeWidth="2"/>)}
    <path d="M0 872H1080" stroke={paper} strokeWidth="3" opacity=".65"/>
  </svg>;
};

const City:FC=()=>{
  const f=useCurrentFrame();
  return <Sheet>
    <Folio index="01" label="ENSAYO AUDIOVISUAL"/>
    <Interactive.Div name="Panem" style={{position:'absolute',left:84,top:205,fontFamily:serif,fontWeight:700,fontSize:218,lineHeight:.95,letterSpacing:-12,color:paper,opacity:progress(f,3,18)}}>PANEM</Interactive.Div>
    <Buildings/>
    <div style={{position:'absolute',left:84,right:120,top:1410,fontSize:64,lineHeight:1.12,fontWeight:700,opacity:progress(f,48,22)}}>
      Una nación.<br/><span style={{color:brass}}>Una contradicción.</span>
    </div>
  </Sheet>;
};

type Sector='Alimentos'|'Energía'|'Tecnología'|'Transporte';
const SectorArt:FC<{kind:Sector}>=({kind})=><svg viewBox="0 0 300 230" width="100%" height="100%" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
  {kind==='Alimentos'&&<g>
    {[65,120,175,230].map((x,i)=><g key={x}><path d={'M'+x+' 210 Q'+(x-12)+' 118 '+(x+8)+' 20'}/>{[45,77,109,141,173].map((y,j)=><g key={y}><path d={'M'+(x+2)+' '+y+' Q'+(x-42)+' '+(y-32)+' '+(x-30)+' '+(y-51)+' Q'+(x+4)+' '+(y-37)+' '+(x+2)+' '+y} fill={brass}/><path d={'M'+(x+2)+' '+y+' Q'+(x+43)+' '+(y-33)+' '+(x+32)+' '+(y-49)+' Q'+(x-2)+' '+(y-39)+' '+(x+2)+' '+y} fill={i===j?red:brass}/></g>)}</g>)}
  </g>}
  {kind==='Energía'&&<g>
    <path d="M25 210L100 28 175 210M47 158H153M66 110H134M79 66H121M48 158L134 110 66 110 121 66M152 158L66 110 134 110 79 66" />
    <path d="M155 210L217 73 279 210M174 164H261M194 120H242M175 164L242 120 194 120 261 164"/>
    <path d="M0 62Q100 92 217 102T300 96M0 89Q100 119 217 130T300 124" stroke={red} strokeWidth="3"/>
    <path d="M18 210H290" strokeWidth="6"/>
  </g>}
  {kind==='Tecnología'&&<g>
    <rect x="83" y="44" width="134" height="142" rx="7" fill={ink}/>
    <rect x="109" y="72" width="82" height="86" stroke={paper} strokeWidth="3"/>
    <path d="M126 90H174V140H126Z" fill={red} stroke={brass}/>
    {[0,1,2,3,4].map(i=><g key={i}><path d={'M'+(100+i*25)+' 44V18H'+(82+i*25)+' M'+(100+i*25)+' 186V212H'+(118+i*25)} stroke={red}/><path d={'M83 '+(60+i*27)+'H28 M217 '+(60+i*27)+'H272'} stroke={ink}/><circle cx="27" cy={60+i*27} r="4" fill={brass}/><circle cx="273" cy={60+i*27} r="4" fill={brass}/></g>)}
  </g>}
  {kind==='Transporte'&&<g>
    <path d="M22 199H280M22 212H280" stroke={red} strokeWidth="4"/>
    <path d="M28 96H165V162H28Z M167 78H222L268 124V162H167Z" fill={ink}/>
    <path d="M185 92H215L244 121H185Z" fill={brass}/>
    <path d="M45 111H145V136H45Z" fill={brass}/>
    {[62,133,190,240].map(x=><circle key={x} cx={x} cy="167" r="19" fill={paper} stroke={ink} strokeWidth="6"/>)}
    <path d="M23 60H140M45 42H155" stroke={gray} strokeWidth="3"/>
  </g>}
</svg>;

const Resource:FC<{kind:Sector;number:string;delay:number;left:number;top:number}>=({kind,number,delay,left,top})=>{
  const f=useCurrentFrame();
  const p=progress(f,delay,24);
  return <div style={{position:'absolute',left,top,width:426,height:400,opacity:p,translate:'0 '+(24*(1-p))+'px'}}>
    <div style={{fontFamily:mono,fontSize:28,letterSpacing:2,color:red}}>DISTRITO {number}</div>
    <div style={{height:245,marginTop:18,borderTop:'2px solid '+ink,borderBottom:'2px solid '+ink,padding:8}}><SectorArt kind={kind}/></div>
    <div style={{fontFamily:serif,fontSize:54,fontWeight:700,marginTop:12}}>{kind}</div>
  </div>;
};

const Resources:FC=()=>{
  const f=useCurrentFrame();
  return <Sheet light>
    <Folio index="02" label="RECURSOS" light/>
    <Interactive.Div name="Resource headline" style={{position:'absolute',top:218,left:84,right:90,fontFamily:serif,fontWeight:700,fontSize:100,lineHeight:1.02,color:ink}}>El Capitolio<br/>depende de ellos.</Interactive.Div>
    <Resource kind="Alimentos" number="11" delay={82} left={84} top={530}/>
    <Resource kind="Energía" number="05" delay={132} left={570} top={530}/>
    <Resource kind="Tecnología" number="03" delay={176} left={84} top={975}/>
    <Resource kind="Transporte" number="06" delay={222} left={570} top={975}/>
    <div style={{position:'absolute',left:84,right:84,top:1435,height:10,background:red,width:912*progress(f,222,32)}}/>
    <div style={{position:'absolute',left:84,right:84,top:1475,fontSize:44,letterSpacing:1,fontWeight:700,opacity:progress(f,241,24)}}>Producción en los distritos.</div>
  </Sheet>;
};

const Network:FC=()=>{
  const f=useCurrentFrame();
  const ring=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6-Math.PI/2;return {x:540+372*Math.cos(a),y:560+372*Math.sin(a),id:i+1};});
  return <svg viewBox="0 0 1080 1120" width="1080" height="1120" style={{position:'absolute',top:415,left:0}}>
    <defs><marker id="arrow" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L12 6 0 12Z" fill={brass}/></marker></defs>
    {[215,295,372,435].map(r=><circle key={r} cx="540" cy="560" r={r} stroke={gray} strokeDasharray="3 12" strokeWidth="2" fill="none" opacity=".65"/>)}
    {ring.map(({x,y,id},i)=>{
      const p=progress(f,i*5,30),dx=540-x,dy=560-y,d=Math.hypot(dx,dy),sx=x+48*dx/d,sy=y+48*dy/d,ex=x+(d-136)*dx/d,ey=y+(d-136)*dy/d;
      const q=((f-i*6)%70+70)%70/70;
      return <g key={id} opacity={p}><line x1={sx} y1={sy} x2={sx+(ex-sx)*p} y2={sy+(ey-sy)*p} stroke={brass} strokeWidth="3" markerEnd="url(#arrow)" opacity=".75"/><circle cx={sx+(ex-sx)*q} cy={sy+(ey-sy)*q} r="6" fill={paper}/><circle cx={x} cy={y} r="45" fill={ink} stroke={paper} strokeWidth="3"/><text x={x} y={y+14} fontFamily={mono} fontSize="38" textAnchor="middle" fill={paper}>{String(id).padStart(2,'0')}</text></g>;
    })}
    <circle cx="540" cy="560" r="132" fill={red} stroke={brass} strokeWidth="3"/>
    <circle cx="540" cy="560" r="117" stroke={paper} opacity=".35" strokeDasharray="3 7" fill="none"/>
    <path d="M477 550H603L540 505Z M483 558H597V570H483Z M492 575V614M524 575V614M556 575V614M588 575V614 M475 620H605" stroke={paper} strokeWidth="8" fill="none"/>
    <text x="540" y="660" textAnchor="middle" fontFamily={sans} fontWeight="700" fontSize="27" fill={paper}>CAPITOLIO</text>
  </svg>;
};

const Paradox:FC=()=>{
  const f=useCurrentFrame();
  return <Sheet>
    <Folio index="03" label="CENTRO Y PERIFERIA"/>
    <Interactive.Div name="Paradox" style={{position:'absolute',left:84,right:84,top:214,fontFamily:serif,fontWeight:700,fontSize:95,lineHeight:1.05,color:paper}}>Producir <span style={{color:brass}}>≠</span><br/>gobernar.</Interactive.Div>
    <Network/>
    <div style={{position:'absolute',left:84,right:84,top:1460,fontFamily:mono,fontSize:30,color:paper,opacity:progress(f,110,25)}}>12 DISTRITOS → CENTRO DE PODER</div>
    <div style={{position:'absolute',left:84,right:84,top:1520,fontSize:42,fontWeight:700,color:brass,opacity:progress(f,130,25)}}>Flujo cualitativo de recursos.</div>
  </Sheet>;
};

const Thesis:FC=()=>{
  const f=useCurrentFrame();
  return <Sheet light>
    <Folio index="04" label="ESTRUCTURA DEL PODER" light/>
    <Interactive.Div name="Question" style={{position:'absolute',left:84,right:84,top:246,fontFamily:serif,fontWeight:700,fontSize:92,lineHeight:1.02,color:ink}}>¿Cómo se sostiene<br/>el poder?</Interactive.Div>
    <div style={{position:'absolute',left:84,right:84,top:690}}>
      {['Territorio','Recursos','Información'].map((label,i)=>{
        const p=progress(f,[80,146,194][i],22);
        return <div key={label} style={{display:'flex',alignItems:'center',gap:34,borderTop:'3px solid '+ink,height:202,opacity:p,translate:(1-p)*30+'px 0'}}>
          <span style={{fontFamily:mono,fontSize:36,color:red}}>0{i+1}</span><span style={{fontFamily:serif,fontSize:94,fontWeight:700}}>{label}</span>
        </div>;
      })}
      <div style={{height:3,background:ink}}/>
    </div>
    <div style={{position:'absolute',left:84,right:84,top:1400,fontSize:46,fontWeight:700,color:red,opacity:progress(f,226,22)}}>Los mecanismos de Panem.</div>
    <div style={{position:'absolute',left:84,right:84,top:1510,fontSize:28,fontFamily:mono,letterSpacing:3}}>AXL RIVERA  /  CINE Y SOCIEDAD</div>
  </Sheet>;
};

type OpeningProps={narration:boolean; words:Word[]};

/** Hold caption pages through brief inter-word gaps; use the actual provider timestamps. */
const OpeningCaptions:FC<{words:Word[]}>=({words})=>{
  const f=useCurrentFrame();
  const {fps}=useVideoConfig();
  const ms=f/fps*1000;
  const pages:Word[][]=[];
  for(const w of words){
    const last=pages.at(-1);
    if(!last||last.length>=5||w.startMs-last[last.length-1].endMs>=400||/[.!?]$/.test(last[last.length-1].text))pages.push([w]);
    else last.push(w);
  }
  const page=pages.find((p,i)=>ms>=p[0].startMs&&ms<Math.min(p[p.length-1].endMs+180,pages[i+1]?.[0].startMs??Infinity));
  if(!page)return null;
  return <div style={{position:'absolute',left:84,right:84,bottom:150,display:'flex',justifyContent:'center',pointerEvents:'none'}}>
    <div style={{backgroundColor:ink,color:paper,padding:'14px 24px',fontFamily:sans,fontWeight:700,fontSize:50,lineHeight:1.18,textAlign:'center',borderBottom:'4px solid '+brass}}>
      {page.map((w,i)=><span key={w.startMs} style={{color:ms>=w.startMs&&ms<w.endMs?'#EBC779':paper}}>{i?' ':''}{w.text}</span>)}
    </div>
  </div>;
};

/** Frame cuts based on the real opening voice: 5.05, 14.396 and 25.646 s. */
export const PanemOpening:FC<OpeningProps>=({narration,words})=>{
  return <AbsoluteFill style={{backgroundColor:ink}}>
    <Sequence name="01 — La ciudad" from={0} durationInFrames={151}><City/></Sequence>
    <Sequence name="02 — Recursos" from={151} durationInFrames={281}><Resources/></Sequence>
    <Sequence name="03 — Paradoja" from={432} durationInFrames={337}><Paradox/></Sequence>
    <Sequence name="04 — Pregunta" from={769} durationInFrames={281}><Thesis/></Sequence>
    {narration&&<Audio src={staticFile('brands/axl-rivera/projects/panem-sistema-de-poder/narration.mp3')} volume={0.86}/>}
    {narration&&<OpeningCaptions words={words}/>}
  </AbsoluteFill>;
};
