import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing} from 'remotion';
import {Intro} from './Intro';
const ink='#151515', accent='#ed0062', paper='#f8edda', green='#ff6700';
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,1,.36,1)});
const serif='Arial, Helvetica, sans-serif';
function Title({lines,y=390,center=false,dark=false}:{lines:string[];y?:number;center?:boolean;dark?:boolean}){
 const f=useCurrentFrame();
 return <g>{lines.map((line,i)=>{const p=ease(f,i*9,i*9+23);return <text key={i} x={center?540:90} y={y+i*116+(1-p)*45} textAnchor={center?'middle':'start'} fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize={Math.min(96, 850/(line.length*.62))} fontStyle={i===lines.length-1?'italic':'normal'} fill={dark?'#fffaf0':i===lines.length-1?'#a90043':ink} opacity={p}>{line}</text>})}</g>;
}
function Frame({index,children}:{index:number;children:React.ReactNode}){
 const f=useCurrentFrame(); const dark=index===3||index===6; const bg=dark?ink:index===2?accent:index===5?green:paper; return <AbsoluteFill style={{background:bg}}><svg viewBox="0 0 1080 1920" width="100%" height="100%" fontFamily="Arial, sans-serif">
 <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff4df"/><stop offset="1" stopColor="#f4dfbd"/></linearGradient><filter id="dotsNoise" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" seed="27" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>
 <rect width="1080" height="1920" fill={index===1||index===4?"url(#bg)":bg}/><rect width="1080" height="1920" fill="#ffffff" filter="url(#dotsNoise)" opacity=".055"/><g opacity={dark?.32:index===2||index===5?.45:.95} transform={`translate(${index%2?35:-35},${Math.sin(f*.025)*22}) rotate(${index%2?8:-8},540,1050)`}><path d="M-120 1100 Q-80 710 270 820 T660 1050 Q790 1330 360 1430 T-120 1100" fill="#ed0062"/><path d="M690 770 Q1050 610 1170 890 L1160 1390 Q860 1500 740 1250 T690 770" fill="#ff6700"/></g>
 
 {children}</svg></AbsoluteFill>;
}
function Problem(){
 const f=useCurrentFrame(), focus=ease(f,110,145), p=ease(f,0,25);
 return <Frame index={1}><Title lines={f<110?['Publicar contenido','es fácil.']:['Lo difícil es','captar la atención.']}/>
 <g opacity={p*(1-focus)}>{Array.from({length:9},(_,i)=>{const x=100+(i%3)*270,y=650+Math.floor(i/3)*260-80*ease(f,0,110);return <g key={i} opacity={ease(f,i*3,i*3+18)} transform={`translate(${x},${y+45*(1-ease(f,i*3,i*3+18))})`}><rect width="245" height="230" rx="16" fill={i%3===0?ink:i%3===1?accent:green}/><circle cx="122" cy="88" r="48" fill={paper}/><path d="M35 170h175 M35 195h125" stroke={paper} strokeWidth="9"/></g>})}</g>
 <g opacity={focus} transform={`translate(500 1000) scale(${.75+.25*focus})`}><circle r="385" fill={ink}/><circle r={320+7*Math.sin(Math.max(0,f-145)*.07)*focus} fill="none" stroke={paper} strokeWidth="3"/><text y="65" textAnchor="middle" fontSize="210" fontWeight="900" letterSpacing="-10" fill={paper}>MIRA.</text></g>
 <g opacity={focus}><rect x="100" y="1400" width="800" height="100" rx="50" fill={ink}/><text x="500" y="1465" textAnchor="middle" fontSize="46" fontWeight="900" fill={paper}>Que alguien te recuerde.</text></g></Frame>;
}
function Solution(){
 const f=useCurrentFrame(), p=ease(f,15,65);
 return <Frame index={2}><Title dark lines={['Ahí es donde','entramos nosotros.']} center/>
 {['Estrategia','Creatividad','Producción'].map((s,i)=>{const q=ease(f,10+i*9,65+i*9);return <g key={s} transform={`translate(${540+(i-1)*300*(1-p)},${820+i*155*q-28*Math.sin(q*Math.PI)}) rotate(${(i-1)*22*(1-p)})`} opacity={q}><rect x="-325" y="-60" width="650" height="120" rx="60" fill={i===1?ink:'#fffdf8'} stroke={i===1?accent:'#d8cec1'} strokeWidth="2"/><text textAnchor="middle" y="16" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="57" fill={i===1?'white':ink}>{s}</text></g>})}
 <path d="M540 1260 L540 1450" stroke="#fffaf0" strokeWidth="4" strokeDasharray="8 12" opacity={p}/><circle cx="540" cy="1450" r={12+10*p} fill="#fffaf0"/></Frame>;
}
function Services(){
 const f=useCurrentFrame(), phase=Math.min(2,Math.floor(f/90)),t=f-phase*90,p=phase===0?ease(t,0,18):1;
 return <Frame index={3}><g opacity={p}>
 {phase===0?<><text x="100" y="470" fontSize="126" fontWeight="900" letterSpacing="-6" fill={paper}>Estrategia.</text><g transform="translate(500 940)">{[0,1,2].map(i=><circle key={i} r={(120+i*105)*(.82+.18*ease(t,i*7,i*7+28))} fill="none" stroke={i===1?green:paper} strokeWidth="8" opacity={ease(t,i*7,i*7+20)}/>)}<path d="M-270 270 L270 -270 M140 -270 H270 V-140" stroke={accent} strokeWidth="34" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,12,48)}/></g>{['Analizar','Planear','Conectar'].map((s,i)=><text key={s} x={500} y={1320+i*70} textAnchor="middle" fontSize="52" fontWeight="900" fill={paper} opacity={ease(t,20+i*8,35+i*8)}>{s}</text>)}</>:phase===1?<><rect x="0" y="0" width="1080" height="1920" fill={green}/><rect width="1080" height="1920" fill="white" filter="url(#dotsNoise)" opacity=".055"/><g transform={`translate(500 800) rotate(${-30+60*ease(t,0,65)+3*Math.sin(t*.07)}) scale(${.8+.2*ease(t,0,30)})`}>{Array.from({length:8},(_,i)=><rect key={i} x="-42" y="-345" width="84" height="690" rx="42" fill={i%2?paper:accent} transform={`rotate(${i*22.5})`}/>)}</g><rect x="90" y="1110" width="820" height="220" fill={ink}/><text x="500" y="1255" textAnchor="middle" fontSize="112" fontWeight="900" letterSpacing="-5" fill={paper}>Creatividad.</text><text x="500" y="1420" textAnchor="middle" fontSize="54" fontWeight="900" fill={ink}>Ideas que conectan.</text></>:<><text x="540" y="410" textAnchor="middle" fontSize="100" fontWeight="900" fill={paper}>Producción</text><text x="540" y="520" textAnchor="middle" fontSize="100" fontWeight="900" fill={paper}>audiovisual.</text><g transform="translate(500 970)">{[0,1,2].map(i=><rect key={i} x={-390+i*260} y={-240+(1-ease(t,i*7,i*7+22))*140} width="240" height="480" rx="18" fill={i===1?paper:i===0?accent:green} opacity={ease(t,i*7,i*7+22)}/>)}<path d="M-65 -100 L115 0 L-65 100Z" fill={ink} opacity={ease(t,18,35)} transform={`scale(${.8+.2*ease(t,18,35)})`}/></g><text x="500" y="1390" textAnchor="middle" fontSize="140" fontWeight="900" letterSpacing="-6" fill={paper}>ACCIÓN.</text></>}
 </g>{phase>0&&t<10?<rect width="1080" height="1920" fill={phase===1?green:ink} opacity={1-ease(t,0,10)}/>:null}</Frame>;
}
function Difference(){
 const f=useCurrentFrame(), p=ease(f,65,105);
 return <Frame index={4}><Title lines={['No es llenar','espacios.']}/>
 <g transform={`translate(0,${-p*100})`} opacity={1-p}>{Array.from({length:9},(_,i)=><rect key={i} x={135+i%3*275} y={720+Math.floor(i/3)*185} width="245" height="155" rx="12" fill="#e7d6bc"/>)}<path d="M160 740 L920 1250 M920 740 L160 1250" stroke={accent} strokeWidth="12" strokeLinecap="round" opacity={ease(f,30,55)}/></g>
 <g opacity={p} transform={`translate(0,${(1-p)*90})`}><rect x="90" y="700" width="900" height="620" rx="36" fill="#fffaf0"/>{['Intención','Identidad','Propósito'].map((s,i)=><g key={s} opacity={ease(f,75+i*24,95+i*24)} transform={`translate(0,${(1-ease(f,75+i*24,95+i*24))*25})`}><circle cx="150" cy={800+i*200} r="32" fill={accent}/><path d={`M134 ${800+i*200} l12 12 l23 -27`} stroke="white" strokeWidth="5" fill="none"/><text x="215" y={825+i*200} fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="94" fill={ink}>{s}</text><line x1="215" x2="900" y1={865+i*200} y2={865+i*200} stroke="#d8cec1" strokeWidth="2"/></g>)}</g></Frame>;
}
function Remember(){
 const f=useCurrentFrame(),phase=Math.min(2,Math.floor(f/90)),t=f-phase*90,p=phase===0?ease(t,0,20):1;
 const labels=['Destacar.','Conectar.','Ser recordado.'];
 return <Frame index={5}><text x="500" y="440" textAnchor="middle" fontWeight="900" fontSize="48" fill={ink}>No seas una publicación más.</text>
 <g opacity={p} transform="translate(500 960)">
 {phase===0?Array.from({length:9},(_,i)=><rect key={i} x={(i%3-1)*220-90} y={(Math.floor(i/3)-1)*220-90} width="180" height="180" rx="18" fill={i===4?ink:paper} transform={i===4?`rotate(${-12*p}) scale(${1+.35*p})`:undefined}/>):phase===1?<><circle cx={-250+125*ease(t,0,45)} r="235" fill={ink}/><circle cx={250-125*ease(t,0,45)} r="235" fill={paper}/><circle r={65*ease(t,25,50)} fill={accent}/></>:<>{[0,1,2].map(i=><circle key={i} r={(125+i*105)*(.75+.25*ease(t,i*6,i*6+24))+8*Math.sin(t*.09-i)} fill="none" stroke={ink} strokeWidth={10-i*2}/>)}<circle r="85" fill={ink}/></>}
 </g><text x="500" y="1430" textAnchor="middle" fontWeight="900" letterSpacing="-5" fontSize={phase===2?100:145} fill={ink} opacity={p}>{labels[phase]}</text></Frame>;
}
function Closing(){
 const f=useCurrentFrame(), p=ease(f,0,25), q=ease(f,40,70);
 return <Frame index={6}><g opacity={p}><text x="540" y="660" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="96" fill="#fffaf0">Haz que tu marca</text><text x="540" y="800" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="104" fill="#fffaf0">sea</text><text x="540" y="980" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize={150+8*Math.sin(Math.PI*q)} fontStyle="italic" fill="#ff82b5" opacity={q}>imposible</text><text x="540" y="1120" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="125" fill="#fffaf0" opacity={q}>de ignorar.</text><path d={`M200 1020 Q${200+340*ease(f,70,105)} ${1020+30*ease(f,70,105)} ${200+680*ease(f,70,105)} 1020`} fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round"/></g></Frame>;
}
export const duration=1530;
function Wipe({d,index}:{d:number;index:number}){const f=useCurrentFrame(); const enter=index===0?0:1-ease(f,0,12); const exit=index===6?0:ease(f,d-12,d-1); const p=Math.max(enter,exit); const boundary=enter>exit?index-1:index; if(p===0)return null; return <AbsoluteFill style={{pointerEvents:"none"}}><svg viewBox="0 0 1080 1920" width="100%" height="100%">{boundary%3===1?<circle cx="540" cy="960" r={(Math.hypot(540,960)+2)*p} fill={accent}/>:boundary%3===2?<rect y={1920*(1-p)} width="1080" height="1920" fill={green}/>:<><rect x={1080*(1-p)} width="1080" height="1920" fill={accent}/><rect x={1080*(1-p)+70} width="1080" height="1920" fill={green}/></>}</svg></AbsoluteFill>;}
export function Film(){return <AbsoluteFill>{[{C:Intro,d:180},{C:Problem,d:240},{C:Solution,d:120},{C:Services,d:270},{C:Difference,d:270},{C:Remember,d:270},{C:Closing,d:180}].map(({C,d},i,a)=><Sequence key={i} from={a.slice(0,i).reduce((s,v)=>s+v.d,0)} durationInFrames={d}><C/><Wipe d={d} index={i}/></Sequence>)}</AbsoluteFill>;}
