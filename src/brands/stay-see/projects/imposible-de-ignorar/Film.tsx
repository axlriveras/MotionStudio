import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing, Img, staticFile} from 'remotion';
import {Intro} from './Intro';
const ink='#151515', accent='#ed0062', paper='#f8edda', green='#ff6700';
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,1,.36,1)});
const serif='Arial, Helvetica, sans-serif';
type StickerName='camera'|'laptop'|'tablet'|'smartphone'|'lens'|'megaphone';
const stickerDir='brands/stay-see/projects/imposible-de-ignorar/stickers';
function Sticker({name,t,start=0,x,y,w,h,angle=0,dx=0,dy=85}:{name:StickerName;t:number;start?:number;x:number;y:number;w:number;h:number;angle?:number;dx?:number;dy?:number}){
 const p=ease(t,start,start+23);
 const settle=Math.sin(Math.PI*p);
 const drift=Math.sin(Math.max(0,t-start-23)*.065)*5*p;
 return <g opacity={p} transform={`translate(${x+dx*(1-p)},${y+dy*(1-p)+drift}) rotate(${angle+(1-p)*-12+settle*3}) scale(${.72+.28*p+.06*settle})`}>
 <foreignObject x={-w/2} y={-h/2} width={w} height={h} style={{overflow:'visible'}}>
 <Img src={staticFile(`${stickerDir}/${name}.png`)} style={{display:'block',width:'100%',height:'100%',objectFit:'contain',filter:'drop-shadow(0px 12px 9px rgba(21,21,21,.22))'}}/>
 </foreignObject></g>;
}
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
 const f=useCurrentFrame(), focus=ease(f,135,160);
 return <Frame index={1}><Title lines={f<125?['Publicar contenido','es fácil.']:['Lo difícil es','captar la atención.']}/>
 <g transform={`translate(${540-105*ease(f,105,150)},1050) scale(${.88+focus*.13})`}>
 <rect x="-240" y="-365" width="480" height="730" rx="54" fill="#ded1c4"/><rect x="-228" y="-353" width="456" height="706" rx="45" fill="#fffdf8" stroke={ink} strokeWidth="3"/>
 <svg x="-200" y="-300" width="400" height="590" viewBox="0 0 400 590" overflow="hidden">
 {Array.from({length:8},(_,i)=>{const y=i*260-990*(1-Math.pow(1-Math.min(f,110)/110,2));return <g key={i} transform={`translate(0,${y})`}><rect width="400" height="240" rx="18" fill={['#ff6700','#ed0062','#f8edda'][i%3]}/><circle cx="200" cy="105" r="65" fill={i%3===0?ink:i%3===1?paper:accent}/>{i%3===1?<path d="M110 150 L200 55 L290 150 Z" fill={ink}/>:i%3===2?<rect x="145" y="50" width="110" height="110" rx="15" fill={ink} transform="rotate(15 200 105)"/>:null}<rect x="22" y="190" width="220" height="9" rx="4" fill="#fff"/><rect x="22" y="210" width="130" height="7" rx="3" fill="#fff"/></g>})}
 </svg><rect x="-55" y="-337" width="110" height="12" rx="6" fill={ink}/>
 <rect x="-110" y="325" width="220" height="8" rx="4" fill={ink}/></g>
 <Sticker name="smartphone" t={f} start={118} x={790} y={1120} w={325} h={420} angle={12} dx={135} dy={40}/>
 <g opacity={focus}><rect x="275" y="1490" width="530" height="88" rx="44" fill={ink}/><text x="540" y="1546" textAnchor="middle" fontSize="34" fill="white">Que alguien te recuerde.</text></g></Frame>;
}
function Solution(){
 const f=useCurrentFrame(), p=ease(f,15,65);
 return <Frame index={2}><Title dark lines={['Ahí es donde','entramos nosotros.']} center/>
 {['Estrategia','Creatividad','Producción'].map((s,i)=>{const q=ease(f,10+i*9,65+i*9);return <g key={s} transform={`translate(${540+(i-1)*300*(1-p)},${820+i*155*q-28*Math.sin(q*Math.PI)}) rotate(${(i-1)*22*(1-p)})`} opacity={q}><rect x="-325" y="-60" width="650" height="120" rx="60" fill={i===1?ink:'#fffdf8'} stroke={i===1?accent:'#d8cec1'} strokeWidth="2"/><text textAnchor="middle" y="16" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="57" fill={i===1?'white':ink}>{s}</text></g>})}
 <path d="M540 1260 L540 1450" stroke="#fffaf0" strokeWidth="4" strokeDasharray="8 12" opacity={p}/><circle cx="540" cy="1450" r={12+10*p} fill="#fffaf0"/></Frame>;
}
function Services(){
 const f=useCurrentFrame(), phase=Math.min(2,Math.floor(f/90)), t=f-phase*90,p=ease(t,0,20);
 const labels=['Estrategia','Creatividad','Producción audiovisual'];
 return <Frame index={3}><Title lines={['Ideas que','conectan.']} dark/>
 <g opacity={p} transform={`translate(0,${(1-p)*70})`}>
 <rect x="100" y="690" width="880" height="700" rx="28" fill="#fffdf8" stroke="#ded4c7" strokeWidth="2"/>
 <rect x="100" y="690" width="880" height="75" rx="28" fill="#e9dfd2"/>{[0,1,2].map(i=><circle key={i} cx={140+i*29} cy="727" r="8" fill={i===0?accent:'#b6ac9f'}/>)}
 <text x="540" y="740" textAnchor="middle" fontSize="32" fontWeight="700" fill={ink}>{labels[phase]}</text>
 {phase===0?<g>
 {[0,1,2,3].map(i=><g key={i}><rect x="165" y={820+i*120} width="440" height="90" rx="12" fill="#f1ece3"/><circle cx="210" cy={865+i*120} r="20" fill={green}/><path d={`M200 ${865+i*120} l8 9 l15 -19`} stroke="white" strokeWidth="4" fill="none"/><rect x="260" y={850+i*120} width={270*ease(t,i*8,i*8+25)} height="12" rx="6" fill={accent}/></g>)}
 <Sticker name="laptop" t={t} start={7} x={721} y={1080} w={390} h={320} angle={-8} dx={125}/>
 </g>:phase===1?<g>
 <rect x="165" y="810" width="750" height="510" rx="10" fill="#ff6700"/><path d="M185 840 L300 840 M185 840 L185 955 M895 1290 L780 1290 M895 1290 L895 1175" stroke="#151515" strokeWidth="5" fill="none"/><circle cx={400+Math.sin(t*.04)*35} cy="1035" r="165" fill={accent}/><text x="385" y="1055" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="76" fontStyle="italic" fill="white" stroke="#151515" strokeWidth="5" paintOrder="stroke fill">Crear.</text><rect x="220" y="865" width="340" height="340" fill="none" stroke="white" strokeDasharray="10 8" strokeWidth="3"/>
 <Sticker name="tablet" t={t} start={8} x={735} y={1080} w={315} h={320} angle={8} dx={110} dy={90}/>
 </g>:<g>
 <rect x="165" y="810" width="750" height="360" rx="12" fill={ink}/><path d="M185 1060 L350 900 L480 1000 L650 850 L895 1060" fill="none" stroke="#ff82b5" strokeWidth="5" opacity=".65"/><rect x="190" y="835" width="80" height="28" rx="8" fill="#ff6700"/><circle cx="210" cy="849" r="6" fill={ink}/>
 <Sticker name="camera" t={t} start={3} x={410} y={1000} w={335} h={315} angle={-5} dx={-90} dy={70}/>
 <Sticker name="lens" t={t} start={14} x={735} y={1025} w={245} h={230} angle={10} dx={100} dy={50}/>
 {[0,1,2].map(i=><rect key={i} x={165+i*45} y={1190+i*43} width={620-i*100} height="30" rx="7" fill={[accent,green,'#ff6700'][i]}/>)}<line x1={180+700*ease(t,0,85)} x2={180+700*ease(t,0,85)} y1="1180" y2="1320" stroke={ink} strokeWidth="4"/></g>}
 </g><text x="540" y="1510" textAnchor="middle" fontSize="38" fill="#fffaf0">{labels[phase]}</text></Frame>;
}
function Difference(){
 const f=useCurrentFrame(), p=ease(f,65,105);
 return <Frame index={4}><Title lines={['No es llenar','espacios.']}/>
 <g transform={`translate(0,${-p*100})`} opacity={1-p}>{Array.from({length:9},(_,i)=><rect key={i} x={135+i%3*275} y={720+Math.floor(i/3)*185} width="245" height="155" rx="12" fill="#e7d6bc"/>)}<path d="M160 740 L920 1250 M920 740 L160 1250" stroke={accent} strokeWidth="12" strokeLinecap="round" opacity={ease(f,30,55)}/></g>
 <g opacity={p} transform={`translate(0,${(1-p)*90})`}><rect x="90" y="700" width="900" height="620" rx="36" fill="#fffaf0"/>{['Intención','Identidad','Propósito'].map((s,i)=><g key={s} opacity={ease(f,75+i*24,95+i*24)} transform={`translate(0,${(1-ease(f,75+i*24,95+i*24))*25})`}><circle cx="150" cy={800+i*200} r="32" fill={accent}/><path d={`M134 ${800+i*200} l12 12 l23 -27`} stroke="white" strokeWidth="5" fill="none"/><text x="215" y={825+i*200} fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="94" fill={ink}>{s}</text><line x1="215" x2="900" y1={865+i*200} y2={865+i*200} stroke="#d8cec1" strokeWidth="2"/></g>)}</g></Frame>;
}
function Remember(){
 const f=useCurrentFrame(), phase=Math.min(2,Math.floor(f/90)),t=f-phase*90,p=ease(t,0,20);
 const labels=['Destacar.','Conectar.','Ser recordado.'];
 return <Frame index={5}><text x="540" y="405" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="54" fill={ink}>No seas una publicación más.</text>
 <g opacity={p} transform={`translate(540,1000) scale(${.8+p*.2})`}>
 {phase===0?Array.from({length:9},(_,i)=><rect key={i} x={(i%3-1)*210-85} y={(Math.floor(i/3)-1)*210-85} width="170" height="170" rx="18" fill={i===4?accent:'#e7d6bc'} transform={i===4?`rotate(${-12*p}) scale(1.25)`:undefined}/>):phase===1?<><circle cx={-230+120*p} cy="0" r="180" fill={accent} opacity=".85"/><circle cx={230-120*p} cy="0" r="180" fill={ink} opacity=".85"/><Sticker name="megaphone" t={t} start={8} x={0} y={0} w={445} h={430} angle={-8} dx={-160} dy={85}/></>:<>{[0,1,2].map(i=><circle key={i} r={100+i*85+p*25+8*Math.sin(t*.09-i*.5)} fill="none" stroke={accent} strokeWidth={7-i*2} opacity={1-i*.25}/>)}<circle r="65" fill={accent}/></>}
 </g><text x="540" y="1510" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontStyle="italic" fontSize={phase===2?105:145} fill={ink} opacity={p}>{labels[phase]}</text></Frame>;
}
function Closing(){
 const f=useCurrentFrame(), p=ease(f,0,25), q=ease(f,40,70);
 return <Frame index={6}><g opacity={p}><text x="540" y="660" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="96" fill="#fffaf0">Haz que tu marca</text><text x="540" y="800" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="104" fill="#fffaf0">sea</text><text x="540" y="980" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize={150+8*Math.sin(Math.PI*q)} fontStyle="italic" fill="#ff82b5" opacity={q}>imposible</text><text x="540" y="1120" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="125" fill="#fffaf0" opacity={q}>de ignorar.</text><path d={`M200 1020 Q${200+340*ease(f,70,105)} ${1020+30*ease(f,70,105)} ${200+680*ease(f,70,105)} 1020`} fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round"/></g></Frame>;
}
export const duration=1530;
function Wipe({d,index}:{d:number;index:number}){const f=useCurrentFrame(); const enter=index===0?0:1-ease(f,0,12); const exit=index===6?0:ease(f,d-12,d-1); const p=Math.max(enter,exit); const boundary=enter>exit?index-1:index; if(p===0)return null; return <AbsoluteFill style={{pointerEvents:"none"}}><svg viewBox="0 0 1080 1920" width="100%" height="100%">{boundary%3===1?<circle cx="540" cy="960" r={1120*p} fill={accent}/>:boundary%3===2?<rect y={1920*(1-p)} width="1080" height="1920" fill={green}/>:<><rect x={1080*(1-p)} width="1080" height="1920" fill={accent}/><rect x={1080*(1-p)+70} width="1080" height="1920" fill={green}/></>}</svg></AbsoluteFill>;}
export function Film(){return <AbsoluteFill>{[{C:Intro,d:180},{C:Problem,d:240},{C:Solution,d:120},{C:Services,d:270},{C:Difference,d:270},{C:Remember,d:270},{C:Closing,d:180}].map(({C,d},i,a)=><Sequence key={i} from={a.slice(0,i).reduce((s,v)=>s+v.d,0)} durationInFrames={d}><C/><Wipe d={d} index={i}/></Sequence>)}</AbsoluteFill>;}
