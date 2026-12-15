import React from 'react';
import {AbsoluteFill, Audio, staticFile, Sequence, interpolate, useCurrentFrame, spring, useVideoConfig} from 'remotion';

const ink='#14263D', paper='#F4F1E9', accent='#C6E875';
const beats=[
 {from:0,end:143,tag:'01 / TU DECISIÓN',lines:['TU FUTURO','EMPIEZA','CONTIGO.'],kind:'hook'},
 {from:143,end:365,tag:'02 / EDUCACIÓN',lines:['DA EL','SIGUIENTE','PASO.'],kind:'path'},
 {from:365,end:500,tag:'03 / TU TIEMPO',lines:['ESTUDIA','A TU RITMO.'],kind:'path'},
 {from:500,end:728,tag:'04 / HORARIO',lines:['ÚNICAMENTE','LOS SÁBADOS'],kind:'calendar'},
 {from:728,end:932,tag:'05 / TU FUTURO',lines:['SIGUE','AVANZANDO.'],kind:'path'},
 {from:932,end:1225,tag:'06 / NUEVO CICLO',lines:['INICIAMOS','EN ENERO','2027'],kind:'date'},
 {from:1225,end:1394,tag:'07 / INSCRIPCIONES',lines:['INSCRÍBETE','HOY.'],kind:'close'},
];
function Scene({beat,index}:{beat:typeof beats[number];index:number}){
 const f=useCurrentFrame(); const {fps}=useVideoConfig(); const duration=beat.end-beat.from;
 const p=spring({frame:f,fps,config:{damping:22,stiffness:95,mass:1}});
 const out=interpolate(f,[duration-10,duration-1],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const dark=index%2===0; const fg=dark?paper:ink;
 return <AbsoluteFill style={{background:dark?ink:paper,color:fg,fontFamily:'Arial, sans-serif',overflow:'hidden'}}>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',width:'100%',height:'100%',opacity:.13}}>
 {Array.from({length:12},(_,i)=><path key={i} d={`M ${i*100} 0 V 1920 M 0 ${i*180} H 1080`} stroke={fg} fill="none"/>)}
 </svg>
 <div style={{position:'absolute',top:190,left:90,fontSize:30,fontWeight:700,letterSpacing:4}}>{beat.tag}</div>
 <div style={{position:'absolute',left:90,right:90,top:390,opacity:out}}>
 {beat.lines.map((line,i)=>{const q=spring({frame:f-i*7,fps,config:{damping:23,stiffness:100}});return <div key={line} style={{overflow:'hidden',marginBottom:8}}><div style={{fontSize:line.length>10?96:line.length>8?110:140,fontWeight:900,letterSpacing:-5,lineHeight:1.02,transform:`translateY(${(1-q)*160}px)`,opacity:q}}>{line}</div></div>})}
 </div>
 <svg viewBox="0 0 900 500" style={{position:'absolute',left:90,top:1050,width:900,height:500,opacity:out,transform:`translateY(${(1-p)*80}px)`}}>
 {beat.kind==='calendar'?<><rect x="5" y="30" width="890" height="430" rx="35" fill="none" stroke={fg} strokeWidth="5"/>{['L','M','M','J','V','S','D'].map((d,i)=><g key={i}><rect x={30+i*122} y="140" width="105" height="220" rx="12" fill={i===5?accent:fg} opacity={i===5?1:.12}/><text x={82+i*122} y="270" textAnchor="middle" fontSize="55" fontWeight="800" fill={i===5?ink:fg}>{d}</text></g>)}</>:beat.kind==='date'?<><rect x="0" y="60" width="900" height="360" rx="28" fill={accent}/><text x="450" y="290" textAnchor="middle" fontSize="170" fontWeight="900" fill={ink}>ENE</text></>:<>{Array.from({length:5},(_,i)=><rect key={i} x={i*174} y={420-(i+1)*70*p} width="150" height={(i+1)*70*p} rx="8" fill={i===4?accent:fg} opacity={i===4?1:.22+i*.13}/>)}<path d="M 50 380 L 810 40 L 720 40 M 810 40 L 810 130" stroke={accent} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1000" strokeDashoffset={1000*(1-p)}/></>}
 </svg>
 <div style={{position:'absolute',left:90,right:90,bottom:190,height:5,background:dark?'#ffffff30':'#14263D30'}}><div style={{height:5,width:`${100*f/duration}%`,background:dark?accent:ink}}/></div>
 </AbsoluteFill>;
}
export type VideoProps = { narrationFile: string };
export const Video:React.FC<VideoProps>=({narrationFile})=> <AbsoluteFill>{narrationFile ? <Audio src={staticFile(narrationFile)} volume={1}/> : null}{beats.map((beat,index)=><Sequence key={beat.from} from={beat.from} durationInFrames={beat.end-beat.from}><Scene beat={beat} index={index}/></Sequence>)}</AbsoluteFill>;
