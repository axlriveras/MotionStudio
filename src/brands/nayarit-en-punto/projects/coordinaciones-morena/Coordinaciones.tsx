import React from 'react';
import {AbsoluteFill,Audio,Img,Easing,Sequence,interpolate,useCurrentFrame,useVideoConfig,staticFile,spring} from 'remotion';
import scenes from './scenes.json';

export type AlignedWord={text:string;startMs:number;endMs:number};
export type ReelProps={timings:number[];voice:boolean;finalVoice?:boolean;alignedWords?:AlignedWord[][]};
const accent='#ef3f52', ink='#15161a', paper='#f4f5f7', gray='#71747c';
const assetDir='brands/nayarit-en-punto/projects/coordinaciones-morena/audio';
export const defaultTimings=scenes.map(s=>Math.ceil((s.voice.split(/\s+/).length/2.75+.35)*30));
export const totalFrames=(timings:number[])=>timings.reduce((a,b)=>a+b,0);
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease=Easing.bezier(.22,1,.36,1);
const easeInOut=Easing.bezier(.65,0,.35,1);
const ramp=(p:number,a:number,b:number)=>interpolate(p,[a,b],[0,1],{...clamp,easing:ease});
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const cx=440;
const font='Arial, Helvetica, sans-serif';
const BrandLogo:React.FC<{dark:boolean;width:number;style?:React.CSSProperties}>=({dark,width,style})=><Img src={staticFile('brands/nayarit-en-punto/identity/logo-original-vector.svg')} alt="Nayarit en Punto" style={{width,height:width*2462/4253,objectFit:'contain',display:'block',filter:dark?'brightness(0) invert(1)':'none',...style}}/>;
type S=React.CSSProperties;
const type=(size:number,weight=800):S=>({fontSize:size,fontWeight:weight,letterSpacing:-size*.048,lineHeight:.99});
const abs=(left:number,top:number,width?:number,height?:number):S=>({position:'absolute',left,top,width,height});
const muted=(dark:boolean)=>dark?'#b7bbc5':gray;
const surface=(dark:boolean)=>dark?'#24262f':'#ffffff';
const border=(dark:boolean)=>dark?'#464952':'#d8dae1';
const p01=(p:number)=>Math.max(0,Math.min(1,p));
const Rule:React.FC<{width?:number;dark:boolean}>=({width=880,dark})=><div style={{width,height:2,background:border(dark)}}/>;
const Kicker:React.FC<{children:React.ReactNode;dark?:boolean}>=({children,dark})=><div style={{fontSize:27,fontWeight:800,letterSpacing:2.5,color:dark?'#ff6576':'#c82f42',lineHeight:1.15}}>{children}</div>;
const Text:React.FC<{children:React.ReactNode;size?:number;style?:S}>=({children,size=42,style})=><div style={{...type(size),...style}}>{children}</div>;
const Note:React.FC<{children:React.ReactNode;dark:boolean;style?:S}>=({children,dark,style})=><div style={{fontSize:34,lineHeight:1.18,fontWeight:600,color:muted(dark),...style}}>{children}</div>;
const Slide:React.FC<{children:React.ReactNode;p:number;at?:number;distance?:number;duration?:number;style?:S;axis?:'x'|'y'}>=({children,p,at=0,distance=54,duration=.075,style,axis='y'})=>{
 const t=ramp(p,at,at+duration);
 return <div style={{...style,opacity:t,translate:axis==='x'?String((1-t)*distance)+'px 0px':'0px '+String((1-t)*distance)+'px'}}>{children}</div>;
};
const Mask:React.FC<{children:React.ReactNode;p:number;at?:number;duration?:number;style?:S}>=({children,p,at=0,duration=.075,style})=>{
 const t=ramp(p,at,at+duration);
 return <div style={{overflow:'hidden',...style}}><div style={{translate:'0px '+String((1-t)*102)+'%',opacity:Math.min(1,t*2.5)}}>{children}</div></div>;
};
const Panel:React.FC<{children:React.ReactNode;dark:boolean;style?:S}>=({children,dark,style})=><div style={{borderRadius:26,border:'2px solid '+border(dark),background:surface(dark),padding:30,boxShadow:dark?'0 16px 36px #0003':'0 16px 36px #15161a09',...style}}>{children}</div>;
const Chip:React.FC<{children:React.ReactNode;dark:boolean;hot?:boolean;style?:S}>=({children,dark,hot,style})=><div style={{display:'inline-flex',alignItems:'center',fontSize:30,fontWeight:800,letterSpacing:-.8,padding:'16px 23px',borderRadius:8,background:hot?accent:surface(dark),border:'2px solid '+(hot?accent:border(dark)),color:hot?'white':dark?paper:ink,...style}}>{children}</div>;
const Person:React.FC<{x:number;y:number;r?:number;color?:string;opacity?:number;scale?:number}>=({x,y,r=32,color='#a3a6b0',opacity=1,scale=1})=><g transform={'translate('+x+' '+y+') scale('+scale+')'} fill={color} opacity={opacity}><circle cy={-r*.53} r={r*.53}/><path d={'M '+(-r)+' '+r*.76+' C '+(-r)+' '+r*.08+' '+(-r*.43)+' '+r*.02+' 0 '+r*.02+' C '+r*.43+' '+r*.02+' '+r+' '+r*.08+' '+r+' '+r*.76+' Z'}/></g>;
const Draw:React.FC<{d:string;t:number;color?:string;width?:number;opacity?:number}>=({d,t,color=accent,width=7,opacity=1})=><path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1-p01(t)} opacity={opacity}/>;
const Icon:React.FC<{kind:'building'|'ballot'|'people'|'document'|'check'|'cross';color:string;size?:number;progress?:number}>=({kind,color,size=100,progress=1})=>{
 const ds={building:'M12 37 L50 12 L88 37 Z M16 43 H84 M24 47 V79 M42 47 V79 M58 47 V79 M76 47 V79 M13 85 H87',ballot:'M15 45 H85 V87 H15 Z M33 45 L24 23 L65 8 L78 44 M35 54 H65',people:'M35 42 A13 13 0 1 0 35 16 A13 13 0 1 0 35 42 M10 81 Q10 51 35 51 Q60 51 60 81 M68 40 A11 11 0 1 0 68 18 A11 11 0 1 0 68 40 M67 50 Q90 50 90 80',document:'M22 8 H62 L82 28 V90 H22 Z M62 8 V28 H82 M35 43 H69 M35 57 H69 M35 71 H58',check:'M17 51 L40 74 L84 27',cross:'M24 24 L76 76 M76 24 L24 76'};
 return <svg width={size} height={size} viewBox="0 0 100 100"><Draw d={ds[kind]} t={progress} color={color} width={6}/></svg>;
};
const Head:React.FC<{p:number;title:string;sub?:string;dark:boolean;size?:number;top?:number}>=({p,title,sub,dark,size=94,top=50})=><div style={abs(0,top,880)}><Mask p={p} at={0}><Text size={size}>{title}</Text></Mask>{sub&&<Slide p={p} at={.05} duration={.07} style={{marginTop:22}}><Note dark={dark}>{sub}</Note></Slide>}</div>;
type ArtProps={p:number;f:number;dark:boolean};
const Hook:React.FC<ArtProps>=({p,f,dark})=>{
 const selected=ramp(p,.35,.55), year=ramp(p,.62,.77);
 return <>
  <div style={abs(0,24,880)}>
   <Mask p={p} at={0}><Text size={102}>¿Por qué tantos</Text></Mask>
   <Mask p={p} at={.025}><Text size={102}>quieren ser</Text></Mask>
   <div style={{overflow:'hidden',marginTop:22}}><div style={{background:accent,padding:'17px 24px 23px',translate:mix(-900,0,ramp(p,.06,.16))+'px 0px',color:'#fff',borderRadius:10}}><Text size={81}>coordinadores<br/>municipales?</Text></div></div>
   <Slide p={p} at={.19}><Note dark={dark} style={{marginTop:21}}>Morena · rumbo a 2027</Note></Slide>
  </div>
  <svg style={{...abs(-10,530,900,525),overflow:'visible'}} viewBox="0 0 900 525">
   {[0,1,2,3].map(r=>Array.from({length:6},(_,i)=>{const n=r*6+i;const t=ramp(p,.12+n*.009,.19+n*.009);const picked=n===14;return <g key={n} transform={'translate('+ (106+i*136)+' '+(78+r*117)+')'}><circle r={50} fill={picked?'#40232b':'#24262e'} stroke={picked?accent:'#42444e'} strokeWidth={picked?3:1} opacity={t}/><Person x={0} y={0} r={32} opacity={t} scale={.35+.65*t+(picked?selected*.16:0)} color={picked?accent:'#c2c4cc'}/></g>}))}
   <g opacity={selected}><circle cx="378" cy="312" r={57+5*Math.sin(f*.12)} fill="none" stroke={accent} strokeWidth="4"/><Draw d="M378 373 V435 H650" t={selected} width={5}/></g>
  </svg>
  <div style={{...abs(568,962,312),opacity:year,translate:mix(60,0,year)+'px 0px',rotate:mix(-4,0,year)+'deg',background:accent,borderRadius:14,padding:'18px 22px',boxShadow:'0 15px 40px #0004',color:'#fff'}}><Kicker dark>RUMBO A</Kicker><Text size={112}>2027</Text></div>
 </>;
};
const CalendarScene:React.FC<ArtProps>=({p,dark})=>{
 const line=ramp(p,.17,.42);
 const cards=[{day:'08',label:'INICIO DEL REGISTRO'},{day:'18',label:'CIERRE DEL REGISTRO'}];
 return <>
  <Head p={p} dark={dark} title="El registro" sub="Octubre de 2026 · Convocatoria de Morena"/>
  <svg style={abs(0,340,880,420)} viewBox="0 0 880 420"><Draw d="M178 370 H704" t={line} width={8}/><circle cx="178" cy="370" r="13" fill={accent}/><circle cx={178+526*line} cy="370" r="13" fill={accent}/></svg>
  {cards.map((c,i)=><Slide key={c.day} p={p} at={.10+i*.13} axis="x" distance={i===0?-85:85} style={abs(i*464,345,416)}>
   <Panel dark={dark} style={{padding:0,overflow:'hidden',textAlign:'center',rotate:i===0?'-1deg':'1deg'}}>
    <div style={{padding:20,background:accent,color:'#fff',fontSize:33,fontWeight:800,letterSpacing:2}}>OCTUBRE</div>
    <div style={{...type(170),padding:'28px 0 16px'}}>{c.day}</div><div style={{fontSize:24,fontWeight:800,padding:'0 14px 32px',letterSpacing:.8,color:muted(dark)}}>{c.label}</div>
   </Panel></Slide>)}
  <Slide p={p} at={.44} style={abs(0,825,880)}>
    <Rule dark={dark}/><div style={{display:'flex',alignItems:'center',gap:28,marginTop:25}}><Text size={125} style={{color:accent}}>6+</Text><div><Text size={45}>Perfiles interesados</Text><Note dark={dark} style={{marginTop:9}}>Tan solo en Tepic, públicamente.</Note></div></div>
    <svg width="880" height="150" viewBox="0 0 880 150">{Array.from({length:6},(_,i)=><Person key={i} x={70+i*145} y={76} r={40} color={i===5?accent:'#a5a8b1'} opacity={ramp(p,.56+i*.035,.65+i*.035)} scale={.6+.4*ramp(p,.56+i*.035,.65+i*.035)}/>)}</svg>
  </Slide>
 </>;
};
const Network:React.FC<ArtProps>=({p,f,dark})=>{
 const nodes=[{x:170,y:145,label:'Comités'},{x:710,y:145,label:'Militantes'},{x:145,y:455,label:'Colonias'},{x:735,y:455,label:'Comunidades'}];
 const join=ramp(p,.12,.32);
 return <>
  <Head p={p} dark={dark} title="Organizar al partido" sub="Coordinación interna, no gobierno" size={92}/>
  <svg style={abs(0,335,880,680)} viewBox="0 0 880 680">
   {[1,2,3].map(i=><circle key={i} cx={cx} cy="300" r={110+i*78} fill="none" stroke="#c4c6cd" strokeWidth="2" opacity={.25*join}/>)}
   {nodes.map((n,i)=>{const t=ramp(p,.12+i*.10,.29+i*.10);const dx=n.x-cx,dy=n.y-300;const a=.18+.74*((f*.008+i*.18)%1);return <g key={n.label}><Draw d={'M440 300 Q440 '+n.y+' '+n.x+' '+n.y} t={t} width={5}/><circle cx={cx+dx*a} cy={300+dy*a} r="8" fill={accent} opacity={t*.65}/><g opacity={t}><circle cx={n.x} cy={n.y} r={84} fill="#fff" stroke="#d8dae1" strokeWidth="3"/><Person x={n.x} y={n.y} r={38} color={ink} scale={t}/><text x={n.x} y={n.y+120} textAnchor="middle" fontFamily={font} fontWeight="800" fontSize="30" fill={ink}>{n.label}</text></g></g>})}
   <circle cx={cx} cy="300" r={115+6*Math.sin(f*.08)} fill="none" stroke={accent} strokeWidth="3" opacity={.38*join}/><circle cx={cx} cy="300" r="105" fill={accent}/><Person x={cx} y={300} r={65} color="white"/><text x={cx} y="452" textAnchor="middle" fontFamily={font} fontWeight="800" fontSize="31" fill={ink}>Coordinación</text>
  </svg>
  <Slide p={p} at={.72} style={abs(0,1030,880)}><Panel dark={dark} style={{display:'flex',alignItems:'center',gap:24,padding:22}}><Icon kind="people" color={accent} size={78} progress={ramp(p,.72,.82)}/><Text size={40}>Presencia territorial del partido</Text></Panel></Slide>
 </>;
};
const Contrast:React.FC<ArtProps>=({p,dark})=>{
 const rows=[{text:'Presidencia municipal',sub:'Cargo de gobierno',kind:'building' as const,good:false},{text:'Candidatura electoral',sub:'Postulación a una elección',kind:'ballot' as const,good:false},{text:'Coordinación partidista',sub:'Función dentro del partido',kind:'people' as const,good:true}];
 return <>
  <Head p={p} dark={dark} title="No es un cargo público" size={94}/>
  {rows.map((r,i)=>{const start=.10+i*.20;const mark=ramp(p,start+.08,start+.18);return <Slide key={r.text} p={p} at={start} axis="x" distance={i%2?90:-90} style={abs(0,340+i*253,880)}><Panel dark={dark} style={{padding:'30px 25px',borderColor:r.good?accent:border(dark),display:'flex',alignItems:'center',gap:23,minHeight:205,background:r.good?'#33242b':surface(dark)}}><div style={{width:105,height:105,flexShrink:0,borderRadius:24,display:'grid',placeItems:'center',background:r.good?accent:'#393c46'}}><Icon kind={r.kind} color="#fff" size={70} progress={ramp(p,start,start+.14)}/></div><div style={{flex:1}}><Text size={48}>{r.text}</Text><Note dark={dark} style={{fontSize:28,marginTop:11}}>{r.sub}</Note></div><Icon kind={r.good?'check':'cross'} color={r.good?'#ff6576':'#c5c8d0'} size={75} progress={mark}/></Panel></Slide>})}
 </>;
};
const Year:React.FC<ArtProps>=({p,f,dark})=>{
 const t=ramp(p,.18,.38), house=ramp(p,.32,.64);
 return <>
  <Slide p={p} at={0} style={abs(0,30,880)}><Text size={83}>¿Por qué tanto<br/>interés?</Text></Slide>
  <div style={{...abs(-50,300,980,330),display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>{'2027'.split('').map((d,i)=>{const q=ramp(p,.10+i*.035,.24+i*.035);return <div key={i} style={{...type(270,900),color:accent,translate:'0px '+mix(290,0,q)+'px',opacity:q,letterSpacing:-19}}>{d}</div>})}</div>
  <div style={{...abs(110,635,660,300),translate:'0px '+(12*Math.sin(f*.025))+'px',opacity:t}}><svg width="660" height="300" viewBox="0 0 660 300"><Draw d="M60 90 L330 14 L600 90 Z M80 105 H580 M80 262 H580 M45 284 H615" t={house} color={paper} width={10}/>{[130,230,330,430,530].map((x,i)=><Draw key={x} d={'M'+x+' 128 V244'} t={ramp(p,.34+i*.04,.53+i*.04)} color={paper} width={26}/>)}</svg></div>
  <Slide p={p} at={.60} style={abs(0,992,880)}><Panel dark={dark} style={{display:'flex',alignItems:'center',gap:18,borderColor:accent}}><Icon kind="ballot" color={accent} size={92} progress={ramp(p,.60,.74)}/><Text size={49}>Renovación de presidencias municipales</Text></Panel></Slide>
 </>;
};
const Timeline:React.FC<ArtProps>=({p,dark})=>{
 const items=[['Organización interna','Actividad del partido'],['Precampaña','Periodo regulado'],['Campaña','Periodo regulado'],['Elección','Votación']];
 const active=Math.min(3,Math.floor(p01((p-.13)/.8)*4));
 return <>
  <Head p={p} dark={dark} title="La ley marca etapas" sub="No todas las actividades tienen la misma naturaleza" size={90}/>
  <svg style={abs(0,340,880,790)} viewBox="0 0 880 790"><path d="M50 76 V735" stroke="#d4d7df" strokeWidth="8" strokeLinecap="round"/><Draw d="M50 76 V735" t={ramp(p,.12,.89)} width={8}/></svg>
  {items.map(([name,sub],i)=>{const isActive=i===active;return <Slide key={name} p={p} at={.10+i*.12} axis="x" distance={55} style={abs(0,345+i*200,880)}><div style={{display:'flex',alignItems:'center',gap:25}}><div style={{width:100,height:100,borderRadius:50,background:isActive?accent:'#e2e4e9',border:'5px solid '+(isActive?accent:'#c8cbd3'),color:isActive?'white':ink,display:'grid',placeItems:'center',fontSize:46,fontWeight:900,scale:isActive?1.02:1}}>{i+1}</div><Panel dark={dark} style={{flex:1,padding:'24px 26px',borderColor:isActive?accent:border(dark)}}><Text size={48}>{name}</Text><Note dark={dark} style={{marginTop:8,fontSize:29}}>{sub}</Note></Panel></div></Slide>})}
 </>;
};
const Spotlight:React.FC<ArtProps>=({p,f,dark})=>{
 const labels=['Reconocimiento','Relaciones políticas','Presencia territorial'];
 return <>
  <Head p={p} dark={dark} title="Visibilidad antes de la campaña" size={89}/>
  <svg style={abs(0,330,880,650)} viewBox="0 0 880 650"><defs><radialGradient id="haloV2"><stop stopColor="#ef3f52" stopOpacity=".32"/><stop offset="1" stopColor="#ef3f52" stopOpacity="0"/></radialGradient></defs><circle cx="440" cy="315" r="340" fill="url(#haloV2)"/>{[140,215,290].map((r,i)=><circle key={r} cx="440" cy="315" r={r+5*Math.sin(f*.07+i)} fill="none" stroke={accent} strokeWidth={i===0?5:2} strokeDasharray={i===1?'12 10':undefined} opacity={ramp(p,.10+i*.10,.29+i*.10)*(i===0?.9:.36)}/>)}{Array.from({length:8},(_,i)=>{const a=i*Math.PI/4+f*.0015;const q=ramp(p,.19+i*.025,.32+i*.025);return <g key={i} opacity={q}><circle cx={440+Math.cos(a)*278} cy={315+Math.sin(a)*278} r="39" fill="#2b2d36" stroke="#50535e" strokeWidth="2"/><Person x={440+Math.cos(a)*278} y={315+Math.sin(a)*278} r={22} color="#aab0bc"/></g>})}<circle cx="440" cy="315" r="108" fill={accent}/><Person x={440} y={315} r={68} color="#fff"/></svg>
  <div style={{...abs(0,960,880),display:'flex',justifyContent:'center',flexWrap:'wrap',gap:12}}>{labels.map((label,i)=><Slide key={label} p={p} at={.35+i*.14}><Chip dark={dark} hot={p>=.39+i*.14&&p<.54+i*.14}>{label}</Chip></Slide>)}</div>
 </>;
};
const Quote:React.FC<ArtProps>=({p,dark})=>{
 const underline=ramp(p,.41,.66);
 return <>
  <Slide p={p} at={0} style={abs(0,26,880)}><Kicker dark>2023 · TRIBUNAL ELECTORAL</Kicker><Text size={80} style={{marginTop:20}}>¿Evadir los tiempos electorales?</Text></Slide>
  <Slide p={p} at={.08} style={abs(0,330,880)}><Panel dark={false} style={{color:ink,padding:'38px 42px 34px',borderRadius:12,rotate:'-.8deg',minHeight:682,position:'relative'}}>
   <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:'3px solid '+ink,paddingBottom:17}}><span style={{fontWeight:900,fontSize:29,letterSpacing:2}}>VOTO DISIDENTE</span><span style={{fontSize:26,fontWeight:700}}>11/07/2023</span></div>
   <div style={{fontFamily:'Georgia, serif',color:accent,fontSize:155,height:125,lineHeight:1,marginTop:15}}>“</div>
   <Mask p={p} at={.20}><div style={{fontSize:82,fontFamily:'Georgia, serif',fontWeight:700,letterSpacing:-3,lineHeight:1.06}}>simulación</div></Mask>
   <Mask p={p} at={.30}><div style={{fontSize:75,fontFamily:'Georgia, serif',fontWeight:700,letterSpacing:-2,lineHeight:1.1}}>para evadir</div></Mask>
   <Mask p={p} at={.40}><div style={{fontSize:94,fontFamily:'Georgia, serif',fontWeight:700,letterSpacing:-3,lineHeight:1.05}}>la ley”</div></Mask>
   <div style={{width:390*underline,height:10,background:accent,marginTop:8,borderRadius:8}}/>
   <Slide p={p} at={.65} style={{marginTop:40}}><Text size={39}>Janine Otálora</Text><Note dark={false} style={{marginTop:8,fontSize:27}}>Magistrada · postura disidente, no sentencia mayoritaria</Note></Slide>
  </Panel></Slide>
 </>;
};
const Limits:React.FC<ArtProps>=({p,dark})=><>
 <Slide p={p} at={0} style={abs(0,28,880)}><Kicker>DECISIÓN MAYORITARIA</Kicker><Text size={90} style={{marginTop:20}}>El proceso no se suspendió</Text><Note dark={dark} style={{marginTop:22}}>Se confirmaron medidas preventivas del INE.</Note></Slide>
 {['No solicitar el voto','No presentar plataformas electorales'].map((txt,i)=>{const a=.20+i*.30;return <Slide key={txt} p={p} at={a} axis="x" distance={i===0?90:-90} style={abs(0,425+i*280,880)}><Panel dark={dark} style={{padding:30,display:'flex',alignItems:'center',gap:28,borderLeft:'9px solid '+accent,minHeight:220}}><div style={{width:120,height:120,borderRadius:'50%',background:'#fff0f2',display:'grid',placeItems:'center',flexShrink:0}}><Icon kind="cross" color={accent} size={90} progress={ramp(p,a+.04,a+.19)}/></div><div><Kicker>RESTRICCIÓN {i+1}</Kicker><Text size={55} style={{marginTop:14}}>{txt}</Text></div></Panel></Slide>})}
 <Slide p={p} at={.80} style={abs(0,1020,880)}><Rule dark={dark}/><Note dark={dark} style={{fontSize:30,marginTop:20}}>Resolución de 2023, no declaración sobre un caso individual en Nayarit.</Note></Slide>
 </>;
const Precedent:React.FC<ArtProps>=({p,dark})=>{
 const bar=ramp(p,.30,.70);
 return <>
  <Head p={p} dark={dark} title="Claudia Sheinbaum" sub="Un antecedente del proceso nacional" size={94}/>
  <div style={abs(0,320,880,750)}>
   <svg style={{position:'absolute',left:0,top:0}} width="880" height="750" viewBox="0 0 880 750"><path d="M60 80 V666" stroke="#41444e" strokeWidth="9" strokeLinecap="round"/><Draw d="M60 80 V666" t={bar} width={9}/><circle cx="60" cy="80" r="18" fill={accent}/><circle cx="60" cy={80+586*bar} r="11" fill={accent}/></svg>
   <Slide p={p} at={.10} style={abs(105,0,775)}><Panel dark={dark} style={{borderLeft:'8px solid '+accent}}><Kicker dark>SEPTIEMBRE 2023</Kicker><Text size={106} style={{color:accent,margin:'17px 0'}}>2023</Text><Text size={57}>Coordinación nacional</Text></Panel></Slide>
   <Slide p={p} at={.47} style={abs(105,405,775)}><Panel dark={dark} style={{borderLeft:'8px solid '+accent}}><Kicker dark>PROCESO ELECTORAL</Kicker><Text size={106} style={{color:accent,margin:'17px 0'}}>2024</Text><Text size={57}>Candidatura presidencial</Text></Panel></Slide>
  </div>
 </>;
};
const Fork:React.FC<ArtProps>=({p,dark})=>{
 const t=ramp(p,.35,.55);
 return <>
  <Head p={p} dark={dark} title="Son procesos distintos" size={94}/>
  <Slide p={p} at={.10} axis="x" distance={-95} style={abs(0,310,880)}><Panel dark={dark} style={{display:'flex',alignItems:'center',gap:28,padding:35}}><Icon kind="people" color={accent} size={125} progress={ramp(p,.10,.27)}/><div><Kicker>PROCESO INTERNO</Kicker><Text size={65} style={{marginTop:15}}>Coordinación</Text></div></Panel></Slide>
  <div style={{...abs(335,590,210,180),display:'grid',placeItems:'center',opacity:t,scale:.6+.4*t,rotate:mix(-12,0,t)+'deg',background:accent,color:'white',borderRadius:20}}><Text size={155}>≠</Text></div>
  <Slide p={p} at={.52} axis="x" distance={95} style={abs(0,790,880)}><Panel dark={dark} style={{display:'flex',alignItems:'center',gap:28,padding:35}}><Icon kind="ballot" color={accent} size={125} progress={ramp(p,.52,.67)}/><div><Kicker>PROCESO ELECTORAL</Kicker><Text size={65} style={{marginTop:15}}>Candidatura</Text></div></Panel></Slide>
  <Slide p={p} at={.76} style={abs(0,1068,880)}><div style={{background:ink,color:paper,padding:'20px 24px',borderRadius:9,textAlign:'center'}}><Text size={46}>Una no garantiza la otra.</Text></div></Slide>
 </>;
};
const End:React.FC<ArtProps>=({p,f,dark})=>{
 const t=ramp(p,.36,.52);
 return <>
  <div style={abs(0,35,880)}><Mask p={p}><Text size={86}>¿Dónde termina</Text></Mask><Mask p={p} at={.05}><Text size={86}>la organización</Text></Mask><Mask p={p} at={.10}><Text size={86}>partidista?</Text></Mask></div>
  <div style={{...abs(0,390,880,8),background:'#444750'}}><div style={{height:8,width:880*t,background:accent}}/></div>
  <Slide p={p} at={.40} style={abs(0,452,880)}><Text size={83} style={{color:accent}}>¿Y dónde empieza<br/>una campaña<br/>anticipada?</Text></Slide>
  <div style={{...abs(710,690,160,210),opacity:.20*ramp(p,.42,.65),translate:'0px '+(10*Math.sin(f*.05))+'px',color:accent}}><Text size={250}>?</Text></div>
  <Slide p={p} at={.74} style={abs(0,862,880)}><div style={{borderTop:'2px solid #4a4c55',paddingTop:20,display:'flex',alignItems:'center',gap:32}}><BrandLogo dark={dark} width={350}/><Note dark={dark} style={{fontSize:28}}>Información<br/>y contexto.</Note></div></Slide>
 </>;
};

const visuals:Record<string,React.FC<ArtProps>>={hook:Hook,calendar:CalendarScene,network:Network,contrast:Contrast,year:Year,timeline:Timeline,spotlight:Spotlight,quote:Quote,limits:Limits,precedent:Precedent,fork:Fork,end:End};
const darkIndices=new Set([0,3,4,6,7,9,11]);
const SceneVisual:React.FC<{scene:typeof scenes[number];index:number;frames:number;lead:number}>=({scene,index,frames,lead})=>{
 const frame=useCurrentFrame();const {fps}=useVideoConfig();
 const p=p01(frame/Math.max(1,frames+lead-1));const dark=darkIndices.has(index);
 const entry=lead>0?interpolate(frame,[0,lead],[0,1],{...clamp,easing:easeInOut}):1;
 const mode=index%3;
 const mask=entry>=1?'none':mode===0?'inset('+((1-entry)*100)+'% 0 0 0)':mode===1?'inset(0 0 0 '+((1-entry)*100)+'%)':'inset(0 '+((1-entry)*100)+'% 0 0)';
 const pulse=spring({frame,fps,config:{damping:28,stiffness:110,mass:.75}});
 const Art=visuals[scene.kind]||End;
 return <AbsoluteFill style={{background:dark?ink:paper,color:dark?paper:ink,fontFamily:font,clipPath:mask,overflow:'hidden'}}>
  <AbsoluteFill style={{backgroundImage:'linear-gradient(90deg,#8a8d9916 1px,transparent 1px),linear-gradient(0deg,#8a8d9916 1px,transparent 1px)',backgroundSize:'80px 80px',backgroundPosition:(p*24)+'px '+(p*38)+'px',opacity:dark?.40:.35}}/>
  <div style={{position:'absolute',left:-350,top:210,width:970,height:1200,background:'radial-gradient(ellipse at center,'+(dark?'#ef3f5211':'#ef3f5209')+' 0%,transparent 67%)',translate:Math.sin(p*2)*180+'px 0px'}}/>
  <div style={{position:'absolute',left:80,right:100,top:76,height:137,display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:'2px solid '+border(dark),paddingBottom:19}}>
   <BrandLogo dark={dark} width={205}/><div style={{fontSize:25,fontWeight:800,letterSpacing:2,color:muted(dark)}}>EXPLICADOR</div>
  </div>
  <div style={{...abs(80,235,880),opacity:Math.min(1,pulse*1.8+.25)}}><Kicker dark={dark}>{scene.kicker}</Kicker></div>
  <div style={{...abs(80,292,880,1160)}}><Art p={p} f={frame} dark={dark}/></div>
  <div style={{position:'absolute',left:80,right:115,top:1640,fontSize:24,lineHeight:1.22,fontWeight:600,color:muted(dark)}}>{scene.source||'Información y contexto'}</div>
  {entry<1&&lead>0&&<div style={{position:'absolute',background:accent,...(mode===0?{left:0,right:0,top:(1-entry)*1920,height:12}:mode===1?{top:0,bottom:0,left:(1-entry)*1080,width:12}:{top:0,bottom:0,right:(1-entry)*1080,width:12}),opacity:interpolate(entry,[0,.15,.88,1],[0,1,1,0],clamp)}}/>}
 </AbsoluteFill>;
};

type Chunk={words:string[];start:number;end:number};
const chunks=(text:string):Chunk[]=>{
 const words=text.trim().split(/\s+/);const result:Chunk[]=[];let start=0;
 while(start<words.length){let end=Math.min(words.length,start+7);
  for(let i=start+3;i<end;i++){if(/[.!?;:,]$/.test(words[i])){end=i+1;break;}}
  if(words.length-end===1)end++;
  result.push({words:words.slice(start,end),start,end});start=end;
 }return result;
};
const Captions:React.FC<{scene:typeof scenes[number];frames:number;index:number;voice:boolean;offset:number;total:number;aligned?:AlignedWord[]}>=({scene,frames,index,voice,offset,total,aligned})=>{
 const f=useCurrentFrame();const {fps}=useVideoConfig();const dark=darkIndices.has(index);
 const list=chunks(aligned?.length?aligned.map(w=>w.text).join(' '):scene.voice),n=list[list.length-1].end;
 const ms=(offset+f)*1000/fps;
 const wordFloat=p01(f/Math.max(1,frames-10))*n;
 const c=aligned?.length?(list.find((_,i)=>i===list.length-1||ms<aligned[list[i+1].start].startMs)||list[list.length-1]):(list.find(x=>wordFloat<x.end)||list[list.length-1]);
 const startFrame=aligned?.length?aligned[c.start].startMs*fps/1000-offset:c.start/n*Math.max(1,frames-10);
 const isActive=(i:number)=>aligned?.length?ms>=aligned[c.start+i].startMs&&ms<aligned[c.start+i].endMs:wordFloat>=c.start+i&&wordFloat<c.start+i+1;
 const enter=interpolate(f-startFrame,[0,Math.max(1,.12*fps)],[.60,1],{...clamp,easing:ease});
 const pct=(offset+f)/Math.max(1,total-1)*100;
 return <AbsoluteFill style={{pointerEvents:'none',fontFamily:font}}>
  <div style={{position:'absolute',left:80,right:110,top:1455,minHeight:153,borderLeft:'7px solid '+accent,background:dark?'#24262f':'#fff',borderRadius:17,display:'flex',alignItems:'center',justifyContent:'center',padding:'20px 28px',boxShadow:dark?'0 14px 28px #0003':'0 12px 28px #15161a10'}}>
   <div style={{fontSize:44,lineHeight:1.17,fontWeight:750,color:dark?paper:ink,textAlign:'center',opacity:enter,translate:'0px '+(1-enter)*8+'px'}}>{c.words.map((w,i)=><React.Fragment key={i}><span style={{color:isActive(i)?(dark?'#ff6c7d':'#c82f42'):undefined}}>{w}</span>{i<c.words.length-1?' ':''}</React.Fragment>)}</div>
  </div>
  <div style={{position:'absolute',left:80,right:100,top:1718,height:5,background:border(dark)}}><div style={{height:5,width:pct+'%',background:accent}}/></div>
  {voice&&<Audio src={staticFile(assetDir+'/'+String(index).padStart(2,'0')+'.wav')} volume={.93}/>}
 </AbsoluteFill>;
};

export const Coordinaciones:React.FC<ReelProps>=({timings,voice,finalVoice,alignedWords})=>{
 const effective=scenes.map((_,i)=>timings[i]||defaultTimings[i]);let offset=0;
 const parts=scenes.map((scene,i)=>{const start=offset,frames=effective[i];offset+=frames;return {scene,i,start,frames};});
 const total=totalFrames(effective);
 const {fps}=useVideoConfig();
 return <AbsoluteFill style={{background:ink}}>
  {parts.map(({scene,i,start,frames})=>{const lead=i===0?0:Math.min(Math.round(fps*.37),start);return <Sequence key={scene.kind} name={scene.kicker+' '+scene.title} from={start-lead} durationInFrames={frames+lead}><SceneVisual scene={scene} index={i} frames={frames} lead={lead}/></Sequence>})}
  {parts.map(({scene,i,start,frames})=><Sequence key={scene.kind+'-audio'} name={'Locución · '+scene.kind} from={start} durationInFrames={frames}><Captions scene={scene} frames={frames} index={i} offset={start} total={total} voice={voice&&!finalVoice} aligned={alignedWords?.[i]}/></Sequence>)}
  {finalVoice&&<Audio src={staticFile(assetDir+'/narration.mp3')} volume={.93}/>}
 </AbsoluteFill>;
};
