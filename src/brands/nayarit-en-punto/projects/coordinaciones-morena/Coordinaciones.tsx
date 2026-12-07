import React from 'react';
import {AbsoluteFill,Audio,Sequence,interpolate,useCurrentFrame,useVideoConfig,staticFile,spring} from 'remotion';
import scenes from './scenes.json';

export type ReelProps={timings:number[];voice:boolean};
const accent='#ef3f52', ink='#15161a', paper='#f4f5f7', gray='#71747c';
const assetDir='brands/nayarit-en-punto/projects/coordinaciones-morena/audio';
export const defaultTimings=scenes.map(s=>Math.ceil((s.voice.split(/\s+/).length/2.75+.35)*30));
export const totalFrames=(timings:number[])=>timings.reduce((a,b)=>a+b,0);
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const font='Arial, Helvetica, sans-serif';
const styleText=(size:number,weight:number=800):React.CSSProperties=>({fontSize:size,fontWeight:weight,letterSpacing:-size*.042,lineHeight:1.02});
const Box:React.FC<{children:React.ReactNode;dark?:boolean;style?:React.CSSProperties}>=({children,dark,style})=><div style={{border:'2px solid '+(dark?'#43434b':'#d9dbe1'),borderRadius:24,background:dark?'#24252b':'#ffffff',padding:28,...style}}>{children}</div>;
const Person:React.FC<{x:number;y:number;r?:number;hot?:boolean}>=({x,y,r=32,hot})=><g transform={'translate('+x+' '+y+')'} fill={hot?accent:'#a3a6b0'}><circle cy={-r*.45} r={r*.55}/><path d={'M '+(-r)+' '+r*.7+' Q '+(-r)+' 0 0 0 Q '+r+' 0 '+r+' '+r*.7+' Z'}/></g>;
const Calendar:React.FC<{day:number;label:string;dark?:boolean}>=({day,label,dark})=><Box dark={dark} style={{width:335,padding:0,overflow:'hidden',textAlign:'center'}}><div style={{background:accent,color:'white',fontSize:36,fontWeight:900,padding:16,letterSpacing:2}}>OCTUBRE</div><div style={{...styleText(135),padding:'20px 0 6px'}}>{day}</div><div style={{fontSize:28,fontWeight:700,paddingBottom:25,color:dark?'#bbbfc9':gray}}>{label}</div></Box>;
const Label:React.FC<{children:React.ReactNode;dark?:boolean}>=({children,dark})=><div style={{fontSize:29,fontWeight:800,letterSpacing:2,color:dark?'#c3c4ca':gray}}>{children}</div>;
const Arrow:React.FC=()=> <div style={{fontSize:76,color:accent,fontWeight:900,lineHeight:1}}>→</div>;
const Graphic:React.FC<{kind:string;dark:boolean;frame:number;progress:number}>=({kind,dark,frame,progress})=>{
  const fg=dark?'#f4f5f7':ink; const reveal=(i:number)=>({opacity:interpolate(frame,[7+i*5,21+i*5],[0,1],clamp),transform:'translateY('+interpolate(frame,[7+i*5,21+i*5],[30,0],clamp)+'px)'});
  if(kind==='hook')return <div style={{height:600,position:'relative',display:'grid',placeItems:'center'}}><svg width="880" height="570" viewBox="0 0 880 570"><rect x="80" y="60" width="720" height="450" rx="32" fill="#202128" stroke="#4b4d56" strokeWidth="3"/>{Array.from({length:24},(_,i)=><g key={i} opacity={interpolate(frame,[i*2,i*2+15],[0,1],clamp)}><Person x={145+(i%6)*118} y={130+Math.floor(i/6)*115} r={35} hot={i===14}/></g>)}<circle cx="381" cy="360" r={60+Math.sin(frame/14)*8} fill="none" stroke={accent} strokeWidth="6"/></svg><div style={{position:'absolute',bottom:10,right:20,background:accent,color:'white',...styleText(80),padding:'15px 30px',borderRadius:12}}>2027</div></div>;
  if(kind==='calendar')return <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:22}}><div style={reveal(0)}><Calendar day={8} label="INICIO"/></div><Arrow/><div style={reveal(2)}><Calendar day={18} label="CIERRE"/></div></div>;
  if(kind==='network')return <svg width="900" height="580" viewBox="0 0 900 580"><g stroke={accent} strokeWidth="5" strokeDasharray="11 9" opacity=".8">{[[160,160],[730,160],[160,430],[730,430],[450,75],[450,510]].map(([x,y],i)=><line key={i} x1="450" y1="285" x2={450+(x-450)*Math.min(1,progress*3)} y2={285+(y-285)*Math.min(1,progress*3)}/>)}</g>{[[160,160],[730,160],[160,430],[730,430],[450,75],[450,510]].map(([x,y],i)=><g key={i} opacity={interpolate(frame,[i*4+12,i*4+25],[0,1],clamp)}><circle cx={x} cy={y} r="65" fill="#fff" stroke="#d6d8df" strokeWidth="3"/><Person x={x} y={y} r={42}/></g>)}<circle cx="450" cy="285" r="106" fill={accent}/><g transform="translate(450 272)" fill="white"><circle cy="-22" r="36"/><path d="M-58 62 Q-58 5 0 5 Q58 5 58 62Z"/></g></svg>;
  if(kind==='contrast')return <div style={{display:'grid',gap:24}}>{['Presidencia municipal','Candidatura electoral','Coordinación del partido'].map((x,i)=><Box key={x} dark={dark} style={{display:'flex',alignItems:'center',gap:30,...reveal(i)}}><span style={{fontSize:76,fontWeight:900,color:i===2?'#54b889':accent}}>{i===2?'✓':'×'}</span><span style={{...styleText(50),color:fg}}>{x}</span></Box>)}</div>;
  if(kind==='year')return <div style={{display:'grid',gap:25}}><div style={{fontSize:260,fontWeight:900,letterSpacing:-25,lineHeight:.95,color:accent,textAlign:'center'}}>2027</div><svg viewBox="0 0 900 280" width="900" height="280"><path d="M135 105 450 15 765 105Z" fill={fg}/><rect x="170" y="105" width="560" height="22" fill={fg}/>{[220,330,440,550,660].map(x=><rect key={x} x={x} y="135" width="45" height="100" rx="3" fill={fg}/>)}<rect x="150" y="240" width="600" height="24" rx="4" fill={fg}/></svg></div>;
  if(kind==='timeline')return <div style={{display:'grid',gap:18}}>{['Organización interna','Precampaña','Campaña','Elección'].map((x,i)=><div key={x} style={{display:'flex',gap:22,alignItems:'center',...reveal(i)}}><div style={{borderRadius:'50%',width:70,height:70,display:'grid',placeItems:'center',background:i===0?accent:'#d7d9df',color:i===0?'white':ink,fontSize:35,fontWeight:900}}>{i+1}</div><Box style={{flex:1,fontSize:47,fontWeight:800,borderColor:i===0?accent:undefined}}>{x}</Box></div>)}</div>;
  if(kind==='spotlight')return <svg width="900" height="600" viewBox="0 0 900 600"><defs><radialGradient id="glow"><stop stopColor="#ef3f52" stopOpacity=".8"/><stop offset="1" stopColor="#ef3f52" stopOpacity="0"/></radialGradient></defs><ellipse cx="450" cy="300" rx={260+Math.sin(frame/20)*35} ry="270" fill="url(#glow)"/><path d="M450 45 150 520H750Z" fill="#ef3f52" opacity=".13"/>{Array.from({length:11},(_,i)=><Person key={i} x={90+i*72} y={460+(i%2)*50} r={40}/>)}<Person x={450} y={290} r={100} hot/><circle cx="450" cy="250" r="152" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="12 14" transform={'rotate('+frame*.3+' 450 250)'}/></svg>;
  if(kind==='quote')return <Box dark={dark} style={{borderLeft:'12px solid '+accent,padding:42}}><div style={{fontFamily:'Georgia,serif',fontSize:170,color:accent,lineHeight:.65}}>“</div><div style={{fontFamily:'Georgia,serif',fontWeight:700,fontSize:74,lineHeight:1.13}}>simulación para evadir la ley</div><div style={{marginTop:45,fontSize:30,fontWeight:700,color:dark?'#c3c4ca':gray}}>Janine Otálora · voto disidente<br/>11 de julio de 2023</div></Box>;
  if(kind==='limits')return <div style={{display:'grid',gap:23}}><Box style={{borderLeft:'12px solid '+accent}}><Label>RESOLUCIÓN</Label><div style={{...styleText(60),marginTop:12}}>No suspender el proceso</div></Box>{['No solicitar el voto','No presentar plataformas electorales'].map((x,i)=><Box key={x} style={{display:'flex',gap:20,alignItems:'center',...reveal(i+1)}}><span style={{color:accent,fontSize:52,fontWeight:900}}>×</span><span style={{...styleText(45)}}>{x}</span></Box>)}</div>;
  if(kind==='precedent')return <div style={{display:'grid',gap:25}}><Box dark={dark} style={{borderLeft:'10px solid '+accent}}><Label dark={dark}>SEPTIEMBRE 2023</Label><div style={{...styleText(64),marginTop:12}}>Coordinación nacional</div></Box><div style={{textAlign:'center',color:accent,fontSize:74,lineHeight:.8}}>↓</div><Box dark={dark}><Label dark={dark}>2024</Label><div style={{...styleText(64),marginTop:12}}>Candidatura presidencial</div></Box></div>;
  if(kind==='fork')return <div style={{display:'grid',gap:24}}><Box><Label>PROCESO INTERNO</Label><div style={{...styleText(66),marginTop:12}}>Coordinación</div></Box><div style={{fontSize:94,fontWeight:900,color:accent,textAlign:'center',lineHeight:1}}>≠</div><Box><Label>PROCESO ELECTORAL</Label><div style={{...styleText(66),marginTop:12}}>Candidatura</div></Box></div>;
  return <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:440}}><div style={{width:350,height:350,border:'6px solid '+accent,borderRadius:'50%',display:'grid',placeItems:'center',fontSize:235,color:accent,fontWeight:900}}>?</div></div>;
};
const captions=(text:string)=>{const w=text.split(/\s+/);const n=Math.ceil(w.length/8);const size=Math.ceil(w.length/n);return Array.from({length:n},(_,i)=>w.slice(i*size,(i+1)*size).join(' '));};
const Scene:React.FC<{scene:typeof scenes[number];index:number;frames:number;voice:boolean}>=({scene,index,frames,voice})=>{
  const f=useCurrentFrame(); const {fps}=useVideoConfig();const p=f/Math.max(1,frames-1);
  const dark=[0,3,4,6,7,9,11].includes(index);
  const entrance=spring({frame:f,fps,config:{damping:24,stiffness:105,mass:0.8}});
  const phrases=captions(scene.voice);
  const phrase=phrases[Math.min(phrases.length-1,Math.floor(p*phrases.length))];
  const foreground=dark?paper:ink;
  return <AbsoluteFill style={{fontFamily:font,background:dark?ink:paper,color:foreground,overflow:'hidden'}}>
    <AbsoluteFill style={{opacity:dark?.08:.05,backgroundImage:'linear-gradient(90deg, #8a8d99 1px, transparent 1px),linear-gradient(0deg, #8a8d99 1px, transparent 1px)',backgroundSize:'72px 72px'}}/>
    <div style={{position:'absolute',left:74,right:74,top:100,display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:'2px solid '+(dark?'#4c4d55':'#d5d7de'),paddingBottom:23}}>
      <div style={{fontSize:35,fontWeight:800,letterSpacing:-1.1}}>Nayarit en Punto<span style={{color:accent}}> ●</span></div><div style={{fontSize:24,letterSpacing:2,fontWeight:700,color:dark?'#bfc1c9':gray}}>EXPLICADOR</div>
    </div>
    <div style={{position:'absolute',left:74,right:80,top:220,opacity:Math.max(.1,entrance),transform:'translateY('+((1-entrance)*52)+'px)'}}>
      <div style={{fontSize:30,fontWeight:900,color:accent,letterSpacing:2.8,marginBottom:25}}>{scene.kicker}</div>
      <div style={{...styleText(index===0?101:scene.title.length>38?76:88),maxWidth:920}}>{scene.title}</div>
      {scene.kind!=='quote'&&<div style={{fontSize:37,fontWeight:500,lineHeight:1.2,marginTop:22,color:dark?'#c1c3cc':gray,maxWidth:875}}>{scene.subtitle}</div>}
    </div>
    <div style={{position:'absolute',left:80,right:100,top:760,height:590,display:'flex',alignItems:'center',justifyContent:'center',opacity:interpolate(f,[1,12],[.35,1],clamp),transform:'translateY('+interpolate(f,[0,20],[26,0],clamp)+'px)'}}>
      <Graphic kind={scene.kind} dark={dark} frame={f} progress={p}/>
    </div>
    <div style={{position:'absolute',left:80,right:110,top:1400,height:180,display:'flex',alignItems:'center',justifyContent:'center',background:dark?'#24252b':'#ffffff',borderRadius:18,padding:'16px 28px',borderLeft:'8px solid '+accent}}>
      <div style={{fontSize:46,lineHeight:1.15,fontWeight:750,textAlign:'center'}}>{phrase}</div>
    </div>
    <div style={{position:'absolute',left:80,right:100,top:1610,fontSize:23,lineHeight:1.3,color:dark?'#bfc1c9':gray}}>{scene.source||'Nayarit en Punto · Información y contexto'}</div>
    <div style={{position:'absolute',left:80,right:100,top:1680,height:5,background:dark?'#43434c':'#d8d9df'}}><div style={{height:5,width:(p*100)+'%',background:accent}}/></div>
    {voice&&<Audio src={staticFile(assetDir+'/'+String(index).padStart(2,'0')+'.wav')} volume={0.93}/>}
  </AbsoluteFill>;
};
export const Coordinaciones:React.FC<ReelProps>=({timings,voice})=>{
 let offset=0;return <AbsoluteFill>{scenes.map((scene,i)=>{const start=offset;const frames=timings[i]||defaultTimings[i];offset+=frames;return <Sequence key={scene.kind} name={scene.kicker+' '+scene.title} from={start} durationInFrames={frames}><Scene scene={scene} index={i} frames={frames} voice={voice}/></Sequence>})}</AbsoluteFill>;
};
