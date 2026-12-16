import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing, Img, staticFile} from 'remotion';
import {Intro} from './Intro';
const ink='#151515', accent='#ed0062', paper='#f8edda', green='#ff6700';
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,1,.36,1)});
const serif='Arial, Helvetica, sans-serif';
type StickerName='camera'|'laptop'|'tablet'|'smartphone'|'lens'|'megaphone';
const stickerDir='brands/stay-see/projects/imposible-de-ignorar/stickers';
function Sticker({name,t,start=0,x,y,w,h,angle=0,dx=0,dy=85}:{name:StickerName;t:number;start?:number;x:number;y:number;w:number;h:number;angle?:number;dx?:number;dy?:number}){
 const span=name==='camera'?16:name==='lens'?30:name==='megaphone'?19:26;
 const p=ease(t,start,start+span);
 const settle=Math.sin(Math.PI*p);
 const drift=Math.sin(Math.max(0,t-start-23)*.065)*5*p;
 return <g opacity={p} transform={`translate(${x+dx*(1-p)},${y+dy*(1-p)+drift}) rotate(${angle+(1-p)*(name==='lens'?65:name==='tablet'?18:-12)+settle*3}) scale(${.82+.18*p+.035*settle})`}>
 <foreignObject x={-w/2} y={-h/2} width={w} height={h} style={{overflow:'visible'}}>
 <Img src={staticFile(`${stickerDir}/${name}.png`)} style={{display:'block',width:'100%',height:'100%',objectFit:'contain',filter:'drop-shadow(0px 5px 4px rgba(21,21,21,.12))'}}/>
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
 const f=useCurrentFrame(), focus=ease(f,125,155), p=ease(f,0,30);
 return <Frame index={1}><Title lines={f<125?['Publicar contenido','es fácil.']:['Lo difícil es','captar la atención.']}/>
 <g opacity={p} transform={`translate(0,${-focus*35})`}>
 <path d="M0 830 L1080 650 L1080 1350 L0 1530Z" fill={accent}/><text x="55" y="1250" fontSize="180" fontWeight="900" letterSpacing="-10" fill={paper} opacity={focus}>MIRA.</text>
 {Array.from({length:5},(_,i)=>{const y=760+i*165-((f*9)%165);return <g key={i} opacity={(1-focus)*.8} transform={`translate(65,${y}) rotate(-12)`}><rect width="245" height="130" rx="12" fill={i%2?paper:green}/><circle cx="65" cy="65" r="35" fill={ink}/><path d="M115 45h100 M115 70h75" stroke={ink} strokeWidth="9"/></g>})}
 <Sticker name="smartphone" t={f} x={625-85*focus} y={1070} w={690+80*focus} h={900+100*focus} angle={-13+19*focus} dx={360} dy={180}/>
 <g opacity={focus} transform="rotate(-5 540 1480)"><rect x="115" y="1415" width="850" height="125" fill={ink}/><text x="540" y="1495" textAnchor="middle" fontSize="48" fontWeight="900" fill={paper}>Que alguien te recuerde.</text></g></g></Frame>;
}
function Solution(){
 const f=useCurrentFrame(), p=ease(f,15,65);
 return <Frame index={2}><Title dark lines={['Ahí es donde','entramos nosotros.']} center/>
 {['Estrategia','Creatividad','Producción'].map((s,i)=>{const q=ease(f,10+i*9,65+i*9);return <g key={s} transform={`translate(${540+(i-1)*300*(1-p)},${820+i*155*q-28*Math.sin(q*Math.PI)}) rotate(${(i-1)*22*(1-p)})`} opacity={q}><rect x="-325" y="-60" width="650" height="120" rx="60" fill={i===1?ink:'#fffdf8'} stroke={i===1?accent:'#d8cec1'} strokeWidth="2"/><text textAnchor="middle" y="16" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="57" fill={i===1?'white':ink}>{s}</text></g>})}
 <path d="M540 1260 L540 1450" stroke="#fffaf0" strokeWidth="4" strokeDasharray="8 12" opacity={p}/><circle cx="540" cy="1450" r={12+10*p} fill="#fffaf0"/></Frame>;
}
function Services(){
 const f=useCurrentFrame(), phase=Math.min(2,Math.floor(f/90)), t=f-phase*90,p=ease(t,0,18);
 const labels=['Estrategia','Creatividad','Producción audiovisual'];
 return <Frame index={3}><Title lines={['Ideas que','conectan.']} dark/>
 <g opacity={p}>
 {phase===0?<><path d="M0 950 L1080 650 L1080 1330 L0 1510Z" fill={paper}/>
 <g transform="rotate(-9 280 880)">{['Analizar','Planear','Conectar'].map((s,i)=><g key={s} opacity={ease(t,12+i*9,28+i*9)}><rect x="75" y={710+i*100} width="340" height="78" fill={i===1?ink:accent}/><text x="100" y={765+i*100} fontSize="44" fontWeight="900" fill="white">{s}</text></g>)}</g>
 <text x="105" y="1300" fontSize="155" fontWeight="900" letterSpacing="-8" fill={ink} opacity={ease(t,5,24)}>PLAN.</text>
 <Sticker name="laptop" t={t} x={665} y={1160} w={850} h={650} angle={-12} dx={450} dy={140}/></>:phase===1?<><path d="M0 740 Q500 560 1080 890 L1080 1450 Q400 1550 0 1280Z" fill={green}/>
 <path d="M110 1150 Q90 680 490 810 T920 740" fill="none" stroke={paper} strokeWidth="24" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(t,5,45)}/>
 {[accent,paper,ink].map((color,i)=><circle key={color} cx={180+i*110} cy={840} r={48*ease(t,i*6,i*6+20)} fill={color}/>)}
 <text x="95" y="1040" fontSize="185" fontWeight="900" letterSpacing="-10" fill={ink} opacity={ease(t,5,22)}>IDEAS</text>
 <Sticker name="tablet" t={t} x={635} y={1140} w={800} h={720} angle={14} dx={-320} dy={220}/>
 <g transform="rotate(-8 250 1350)"><rect x="70" y="1290" width="390" height="115" fill={accent}/><text x="265" y="1370" textAnchor="middle" fontSize="76" fontWeight="900" fill="white">Crear.</text></g></>:<>
 <circle cx="600" cy="1090" r={430*p} fill={accent}/><circle cx="600" cy="1090" r={355*p} fill="none" stroke={paper} strokeWidth="4"/>
 <text x="540" y="910" textAnchor="middle" fontSize="170" fontWeight="900" letterSpacing="-9" fill={paper} opacity={ease(t,0,15)}>ACCIÓN</text>
 <Sticker name="camera" t={t} x={375} y={1060} w={690} h={670} angle={-9} dx={-420} dy={60}/>
 <Sticker name="lens" t={t} start={10} x={830} y={1290} w={480} h={440} angle={22-38*ease(t,12,70)} dx={320} dy={250}/>
 <path d="M90 780h100 M90 780v100 M990 1370h-100 M990 1370v-100" stroke={paper} strokeWidth="7" fill="none"/>
 </>}
 </g><g transform={`translate(0,${(1-ease(t,15,32))*45})`} opacity={ease(t,15,32)}><text x="90" y="1570" fontSize={phase===2?65:105} fontWeight="900" letterSpacing="-3" fill={paper}>{labels[phase]}</text><path d={`M90 1600 H${90+850*ease(t,20,45)}`} stroke={phase===1?green:accent} strokeWidth="10"/></g>
 {phase===2&&t>78?<circle cx="830" cy="1290" r={1500*ease(t,78,89)} fill={accent}/>:null}</Frame>;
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
 {phase===0?Array.from({length:9},(_,i)=><rect key={i} x={(i%3-1)*210-85} y={(Math.floor(i/3)-1)*210-85} width="170" height="170" rx="18" fill={i===4?accent:'#e7d6bc'} transform={i===4?`rotate(${-12*p}) scale(1.25)`:undefined}/>):phase===1?<><circle cx="0" cy="0" r="420" fill={paper}/><text x="-400" y="-220" fontSize="140" fontWeight="900" letterSpacing="-6" fill={ink} opacity={ease(t,0,20)}>HAZTE</text><text x="-400" y="-100" fontSize="140" fontWeight="900" letterSpacing="-6" fill={ink} opacity={ease(t,8,28)}>OÍR.</text>{[0,1,2].map(i=><path key={i} d={`M${110+i*95} -${120+i*85} Q${230+i*100} 0 ${110+i*95} ${120+i*85}`} fill="none" stroke={ink} strokeWidth="12" opacity={ease(t,15+i*8,30+i*8)}/>)}<Sticker name="megaphone" t={t} start={0} x={-100} y={25} w={790} h={740} angle={-16} dx={-420} dy={160}/></>:<>{[0,1,2].map(i=><circle key={i} r={100+i*85+p*25+8*Math.sin(t*.09-i*.5)} fill="none" stroke={accent} strokeWidth={7-i*2} opacity={1-i*.25}/>)}<circle r="65" fill={accent}/></>}
 </g><text x="540" y="1510" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontStyle="italic" fontSize={phase===2?105:145} fill={ink} opacity={p}>{labels[phase]}</text></Frame>;
}
function Closing(){
 const f=useCurrentFrame(), p=ease(f,0,25), q=ease(f,40,70);
 return <Frame index={6}><g opacity={p}><text x="540" y="660" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="96" fill="#fffaf0">Haz que tu marca</text><text x="540" y="800" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="104" fill="#fffaf0">sea</text><text x="540" y="980" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize={150+8*Math.sin(Math.PI*q)} fontStyle="italic" fill="#ff82b5" opacity={q}>imposible</text><text x="540" y="1120" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="125" fill="#fffaf0" opacity={q}>de ignorar.</text><path d={`M200 1020 Q${200+340*ease(f,70,105)} ${1020+30*ease(f,70,105)} ${200+680*ease(f,70,105)} 1020`} fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round"/></g></Frame>;
}
export const duration=1530;
function Wipe({d,index}:{d:number;index:number}){const f=useCurrentFrame(); const enter=index===0?0:1-ease(f,0,12); const exit=index===6?0:ease(f,d-12,d-1); const p=Math.max(enter,exit); const boundary=enter>exit?index-1:index; if(p===0)return null; return <AbsoluteFill style={{pointerEvents:"none"}}><svg viewBox="0 0 1080 1920" width="100%" height="100%">{boundary%3===1?<circle cx="540" cy="960" r={1120*p} fill={accent}/>:boundary%3===2?<rect y={1920*(1-p)} width="1080" height="1920" fill={green}/>:<><rect x={1080*(1-p)} width="1080" height="1920" fill={accent}/><rect x={1080*(1-p)+70} width="1080" height="1920" fill={green}/></>}</svg></AbsoluteFill>;}
export function Film(){return <AbsoluteFill>{[{C:Intro,d:180},{C:Problem,d:240},{C:Solution,d:120},{C:Services,d:270},{C:Difference,d:270},{C:Remember,d:270},{C:Closing,d:180}].map(({C,d},i,a)=><Sequence key={i} from={a.slice(0,i).reduce((s,v)=>s+v.d,0)} durationInFrames={d}><C/><Wipe d={d} index={i}/></Sequence>)}</AbsoluteFill>;}
