import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, staticFile, Sequence, useCurrentFrame, interpolate, Easing} from 'remotion';
import {Intro} from './Intro';
const ink='#151515', accent='#ed0062', paper='#f8edda', orange='#ff6700';
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,1,.36,1)});
const typeface='Arial, Helvetica, sans-serif';

const range=(count:number)=>Array.from({length:count},(_,i)=>i);
function Frame({index,children}:{index:number;children:React.ReactNode}){
 const bg=[paper,paper,ink,ink,paper,orange,ink][index];
 return <AbsoluteFill style={{background:bg}}><svg viewBox="0 0 1080 1920" fontFamily={typeface}>
 <defs><pattern id="screen" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="8" cy="8" r="4" fill={ink}/></pattern></defs>
 {children}</svg></AbsoluteFill>;
}

function Problem(){
 const f=useCurrentFrame(), stop=ease(f,96,120);
 const blink=1-.96*Math.sin(Math.PI*ease(f,172,197));
 const gaze=80*Math.sin((f-130)*.07)*(1-ease(f,175,210));
 return <Frame index={1}>
 <g transform="rotate(-9 540 960)">
 {range(5).map(i=><g key={i} transform={`translate(${(i-1)*380} ${(i%2?1:-1)*(f*3+1600*stop)})`}>
 {range(9).map(j=><g key={j} transform={`translate(0 ${j*390-680})`}>
 <rect width="365" height="375" fill={[accent,ink,orange][(j+i)%3]}/>
 {(j+i)%2?<circle cx="182" cy="187" r="152" fill="url(#screen)"/>:<path d="M0 375L365 0V375Z" fill={paper}/>}
 </g>)}</g>)}</g>
 <rect width="1080" y={680-680*stop} height={560+1360*stop} fill={paper}/>
 <g fill={ink} fontWeight="900" textAnchor="middle" letterSpacing="-5" transform={`translate(540 ${-420*stop})`}>
 <text y="910" fontSize="100">{f<106?'Publicar contenido':'Lo difícil es'}</text>
 <text y="1100" fontSize={f<106?210:103}>{f<106?'es fácil.':'captar la atención.'}</text></g>
 <g transform={`translate(540 1040) scale(${stop} ${stop*blink})`}>
 <path d="M-470 0Q0 -550 470 0Q0 550 -470 0" fill={ink}/>
 <g transform={`translate(${gaze} 0)`}><circle r="211" fill={orange}/><circle r="210" fill="url(#screen)"/><circle r="129" fill={ink}/><circle cx="55" cy="-53" r="37" fill={paper}/></g></g>
 <text x="540" y="1500" textAnchor="middle" fontSize="70" fontWeight="900" fill={ink} opacity={ease(f,142,158)}>Que alguien te recuerde.</text>
 </Frame>;
}

function Solution(){
 const f=useCurrentFrame();
 return <Frame index={2}>
 {range(12).map(i=><path key={i} transform={`translate(915 1400) rotate(${i*30+f*.32})`} d={`M0 0L-104 ${-360*ease(f,i,i+42)}H104Z`} fill={i%2?accent:orange}/>)}
 {['Ahí es donde','entramos','nosotros.'].map((word,i)=>{
 const p=ease(f,5+i*7,32+i*7);
 return <text key={word} x={86-845*(1-p)} y={600+i*164} fontWeight="900" fontSize={i?185:97} letterSpacing="-7" fill={i===2?orange:paper}>{word}</text>;
 })}
 {['Estrategia','Creatividad','Producción'].map((word,i)=><text key={word} x="95" y={1190+i*88} fontSize="66" fontWeight="700" fill={paper} opacity={ease(f,40+i*9,58+i*9)}>{word}</text>)}
 </Frame>;
}
function Services(){
 const f=useCurrentFrame(), phase=f<49?0:f<80?1:2,
 t=interpolate(f,[0,49,80,270],[0,90,180,270])-phase*90,p=phase===0?ease(t,0,18):1;
 return <Frame index={3}><g opacity={p}>
 {phase===0?<><text x="100" y="470" fontSize="126" fontWeight="900" letterSpacing="-6" fill={paper}>Estrategia.</text><g transform="translate(540 940)">{[0,1,2].map(i=><circle key={i} r={(120+i*105)*(.82+.18*ease(t,i*7,i*7+28))} fill="none" stroke={i===1?orange:paper} strokeWidth="8" opacity={ease(t,i*7,i*7+20)}/>)}<path d="M-270 270 L270 -270 M140 -270 H270 V-140" stroke={accent} strokeWidth="34" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,12,48)}/></g>{['Analizar','Planear','Conectar'].map((s,i)=><text key={s} x={500} y={1320+i*70} textAnchor="middle" fontSize="52" fontWeight="900" fill={paper} opacity={ease(t,20+i*8,35+i*8)}>{s}</text>)}</>:phase===1?<><rect x="0" y="0" width="1080" height="1920" fill={orange}/><g transform={`translate(540 765) rotate(${-30+60*ease(t,0,65)+3*Math.sin(t*.07)}) scale(${.8+.2*ease(t,0,30)})`}>{Array.from({length:8},(_,i)=><rect key={i} x="-42" y="-345" width="84" height="690" rx="42" fill={i%2?paper:accent} transform={`rotate(${i*22.5*ease(t,0,32)})`}/>)}</g><rect x="120" y="1110" width="840" height="220" fill={ink}/><text x="540" y="1255" textAnchor="middle" fontSize="112" fontWeight="900" letterSpacing="-5" fill={paper}>Creatividad.</text><text x="540" y="1420" textAnchor="middle" fontSize="54" fontWeight="900" fill={ink}>Ideas que conectan.</text></>:<><text x="540" y="410" textAnchor="middle" fontSize="100" fontWeight="900" fill={paper}>Producción</text><text x="540" y="520" textAnchor="middle" fontSize="100" fontWeight="900" fill={paper}>audiovisual.</text><g transform="translate(540 970)">{[0,1,2].map(i=><rect key={i} x={-390+i*260} y={-240+(1-ease(t,i*7,i*7+22))*140} width="240" height="480" rx="18" fill={i===1?paper:i===0?accent:orange} opacity={ease(t,i*7,i*7+22)}/>)}<path d="M-65 -100 L115 0 L-65 100Z" fill={ink} opacity={ease(t,18,35)} transform={`rotate(${-90*(1-ease(t,18,35))}) scale(${.8+.2*ease(t,18,35)})`}/></g><text x="540" y="1390" textAnchor="middle" fontSize="140" fontWeight="900" letterSpacing="-6" fill={paper}>ACCIÓN.</text></>}
 </g>{phase>0&&t<10?<rect width="1080" height="1920" fill={phase===1?orange:ink} opacity={1-ease(t,0,10)}/>:null}</Frame>;
}

function Difference(){
 const f=useCurrentFrame(), lift=ease(f,68,96);
 return <Frame index={4}>
 <g transform={`translate(0 ${-2100*lift})`}>
 {range(11).filter(i=>i<4||i>6).map(i=><text key={i} x={540+(i%2?1:-1)*(f*2-70)} y={i*195+65} textAnchor="middle" fontWeight="900" fontSize="186" fill="none" stroke={ink} strokeWidth="2">ESPACIOS</text>)}
 <rect y="670" width="1080" height="540" fill={paper}/>
 <text x="90" y="848" fontSize="130" fontWeight="900">No es llenar</text>
 <text x="90" y="1060" fontSize="195" letterSpacing="-9" fontWeight="900">espacios.</text>
 <path d="M64 1060L986 925 M920 910L136 1100" fill="none" stroke={accent} strokeWidth="23" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(f,30,60)}/>
 </g>
 <g transform={`translate(0 ${1920*(1-lift)})`}>
 <circle cx="925" cy="330" r="380" fill={orange}/><circle cx="925" cy="330" r="380" fill="url(#screen)"/>
 {['Intención','Identidad','Propósito'].map((word,i)=>{
 const p=ease(f,114+i*39,134+i*39);
 return <g key={word} transform={`translate(${(i%2?-1:1)*1100*(1-p)} ${690+i*245})`}>
 <rect width="1080" height="246" fill={[ink,paper,accent][i]}/>
 <text x={i===1?185:75} y="178" fontSize="196" fontWeight="900" letterSpacing="-10" fill={[orange,ink,'white'][i]}>{word}</text></g>;
 })}
 <path d="M90 1510Q480 1430 990 1500L455 1550" stroke={ink} strokeWidth="14" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(f,214,247)}/>
 </g></Frame>;
}
function Remember(){
 const f=useCurrentFrame(),phase=f<159?0:f<207?1:2,t=f-[0,159,207][phase],p=ease(t,0,20);
 const labels=['Destacar.','Conectar.','Ser recordado.'];
 return <Frame index={5}><text x="540" y="440" textAnchor="middle" fontWeight="900" fontSize="59" fill={ink}>No seas una publicación más.</text>
 <g opacity={p} transform="translate(540 960)">
 {phase===0?range(21).map(i=><path key={i} transform={`translate(${(i-10)*42} ${i===10?-150*p:36*Math.sin(i*.6+t*.08)})`} d="M-16 270V-160H-32L0 -225L32 -160H16V270Z" fill={i===10?ink:paper}/>):phase===1?<><circle cx={-250+125*ease(t,0,45)} r="235" fill={ink}/><circle cx={250-125*ease(t,0,45)} r="235" fill={paper}/><circle r={110*ease(t,25,50)} fill={accent}/></>:<>{[0,1,2].map(i=><circle key={i} r={(125+i*105)*(.75+.25*ease(t,i*6,i*6+24))+16*Math.sin(t*.09-i)} fill="none" stroke={ink} strokeWidth={10-i*2}/>)}<circle r="85" fill={ink}/></>}
 </g><text x="540" y="1430" textAnchor="middle" fontWeight="900" letterSpacing="-5" fontSize={phase===2?100:145} fill={ink} opacity={phase===0?ease(f,105,120):p}>{labels[phase]}</text></Frame>;
}
function Closing(){
 const f=useCurrentFrame(), p=ease(f,0,25), q=ease(f,82,101);
 return <Frame index={6}><g opacity={p}><text x="540" y="660" textAnchor="middle" fontFamily={typeface} fontWeight="900" letterSpacing="-3" fontSize="96" fill="#fffaf0">Haz que tu marca</text><text x="540" y="800" textAnchor="middle" fontFamily={typeface} fontWeight="900" letterSpacing="-3" fontSize="104" fill="#fffaf0">sea</text><text x="540" y="980" textAnchor="middle" fontFamily={typeface} fontWeight="900" letterSpacing="-3" fontSize={175+8*Math.sin(Math.PI*q)} fontStyle="italic" fill="#ff82b5" opacity={q}>imposible</text><text x="540" y="1120" textAnchor="middle" fontFamily={typeface} fontWeight="900" letterSpacing="-3" fontSize="125" fill="#fffaf0" opacity={q}>de ignorar.</text><path d={`M200 1020 Q${200+340*ease(f,70,105)} ${1020+30*ease(f,70,105)} ${200+680*ease(f,70,105)} 1020`} fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round"/></g></Frame>;
}
export const duration=1530;
export function Film(){return <AbsoluteFill>
 <Audio src={staticFile('brands/stay-see/projects/imposible-de-ignorar/locucion.mp3')} />
 {[{C:Intro,d:180},{C:Problem,d:240},{C:Solution,d:120},{C:Services,d:270},{C:Difference,d:270},{C:Remember,d:270},{C:Closing,d:180}].map(({C,d},i,a)=><Sequence key={i} from={a.slice(0,i).reduce((s,v)=>s+v.d,0)} durationInFrames={d}><C/></Sequence>)}</AbsoluteFill>;}
