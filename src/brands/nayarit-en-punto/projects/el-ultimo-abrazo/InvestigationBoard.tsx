import type {FC,ReactNode} from 'react';
import {AbsoluteFill,staticFile,useCurrentFrame} from 'remotion';

const W=720,H=1280;
const ink='#292520',red='#94392e',paper='#d8c7a5';
const font='Georgia, Times New Roman, serif', mono='DejaVu Sans Mono, monospace',sans='Arial, DejaVu Sans, sans-serif';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const p=clamp(v);return p*p*(3-2*p);};
const rand=(i:number)=>((Math.sin(i*179.37+75.18)*43758.5453)%1+1)%1;
type Pose={x:number;y:number;z:number;r:number};
type Key=Pose & {f:number};
type Mode='opening'|'indicios'|'causa'|'lineas'|'estado'|'recap';
const poses:Key[]=[
 {f:0,x:360,y:614,z:.81,r:-1.4},
 {f:78,x:360,y:620,z:.94,r:-.8},
 {f:155,x:310,y:656,z:1.27,r:.1},
 {f:239,x:205,y:665,z:1.60,r:.25},
 {f:340,x:512,y:756,z:1.86,r:-.35},
 {f:420,x:290,y:833,z:1.70,r:.15},
 {f:462,x:202,y:903,z:1.81,r:.5},
 {f:539,x:202,y:908,z:1.92,r:0},
 {f:650,x:492,y:576,z:1.83,r:-.4},
 {f:749,x:492,y:576,z:2.30,r:0},
];
function camera(f:number,keys:Key[]):Pose{
 const last=keys[keys.length-1];if(f>=last.f)return last;
 for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(f<=b.f){const p=smooth((f-a.f)/(b.f-a.f));return {x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,z:a.z+(b.z-a.z)*p,r:a.r+(b.r-a.r)*p};}}
 return keys[0];
}
const Label:FC<{x:number;y:number;children:string;size?:number;color?:string;bold?:boolean;anchor?:'start'|'middle'|'end'}>=({x,y,children,size=15,color=ink,bold=false,anchor='start'})=><text x={x} y={y} fontFamily={mono} fontSize={size} fontWeight={bold?700:400} letterSpacing=".6" textAnchor={anchor} fill={color}>{children}</text>;
const Head:FC<{x:number;y:number;children:string;size?:number;color?:string;anchor?:'start'|'middle'|'end'}>=({x,y,children,size=36,color=ink,anchor='start'})=><text x={x} y={y} fontFamily={font} fontWeight="700" fontSize={size} fill={color} textAnchor={anchor}>{children}</text>;
const Copy:FC<{x:number;y:number;children:string;size?:number;color?:string;bold?:boolean}>=({x,y,children,size=20,color=ink,bold=false})=><text x={x} y={y} fontFamily={sans} fontWeight={bold?700:400} fontSize={size} fill={color}>{children}</text>;
const Pin:FC<{x:number;y:number;dark?:boolean}>=({x,y,dark=false})=><g>
 <ellipse cx={x+5} cy={y+8} rx="8" ry="5" fill="#090704" opacity=".6"/>
 <path d={'M'+x+' '+(y-2)+'l3 10'} stroke="#493322" strokeWidth="2"/>
 <circle cx={x} cy={y} r="6.5" fill={dark?'url(#pin-dark)':'url(#pin-red)'}/>
 <circle cx={x-2} cy={y-2} r="1.65" fill="#f5b491" opacity=".6"/>
</g>;
const Sheet:FC<{x:number;y:number;w:number;h:number;angle?:number;color?:string;children:ReactNode}>=({x,y,w,h,angle=0,color=paper,children})=><g transform={'translate('+x+' '+y+') rotate('+angle+' '+w/2+' '+h/2+')'}>
 <rect x="4" y="11" width={w} height={h} fill="#0b0906" opacity=".48" rx="2" filter="url(#small-shadow)"/>
 <path d={'M0 1L'+(w-7)+' 0L'+w+' 8L'+(w-1)+' '+(h-2)+'L9 '+h+'L0 '+(h-8)+'Z'} fill={color}/>
 <rect width={w-1} height={h-1} fill="url(#paper-fiber)" opacity=".66"/>
 <path d={'M4 '+(h-9)+'L'+(w-14)+' '+(h-3)+'L'+(w-1)+' '+(h-15)} stroke="#8d7a57" strokeOpacity=".42" fill="none"/>
 <path d={'M'+(w-20)+' 0L'+w+' 20L'+(w-19)+' 18Z'} fill="#f7e8c0" opacity=".27"/>
 {children}
 </g>;
const Thread:FC<{d:string;opacity?:number}>=({d,opacity=1})=><g fill="none" opacity={opacity} strokeLinecap="round">
 <path d={d} stroke="#0d0807" strokeWidth="5.1" opacity=".6" transform="translate(2 4)"/>
 <path d={d} stroke="#6b201b" strokeWidth="3.5"/>
 <path d={d} stroke="#b6513d" strokeWidth="1.4" transform="translate(-.45 -.45)"/>
 <path d={d} stroke="#df9b7d" strokeWidth=".55" opacity=".6" strokeDasharray="2 4"/>
</g>;
const Photo:FC<{enabled?:boolean}>=({enabled})=><Sheet x={55} y={338} w={276} h={212} angle={-6} color="#d9d1ba">
 {enabled?<image href={staticFile('brands/nayarit-en-punto/projects/el-ultimo-abrazo/generated-preview/plates/exterior.png')} x="10" y="10" width="256" height="155" preserveAspectRatio="xMidYMid slice"/>:<g transform="translate(10 10)"><rect width="256" height="155" fill="#2d302b"/><path d="M28 67L185 39L228 63V128H28Z" fill="#797265"/><path d="M28 67L185 39L228 63L72 78Z" fill="#a49a84"/><path d="M185 39L228 63V128H185Z" fill="#3f453e"/><rect x="56" y="83" width="57" height="33" fill="#171d1a"/><rect x="134" y="78" width="36" height="50" fill="#1b211c"/><path d="M0 133H256" stroke="#ada18a"/></g>}
 <Label x={14} y={187} size={10}>VIVIENDA · ILUSTRACIÓN</Label><Label x={14} y={200} size={9}>NO ES EL DOMICILIO REAL</Label>
</Sheet>;
const Dust:FC<{frame:number}>=({frame})=><g>{Array.from({length:46},(_,i)=>{
 const x=70+rand(i+180)*580+Math.sin(frame/113+i)*15,y=160+(rand(i+30)*1000+frame*(.15+rand(i+50)*.36))%1000;
 return <circle key={i} cx={x} cy={y} r={.35+rand(i+90)*1.15} fill="#f4d49b" opacity={.06+rand(i+135)*.25}/>;
})}</g>;
const BoardWorld:FC<{plates?:boolean;revealed:boolean;showLines:boolean}>=({plates,revealed,showLines})=><g>
 <rect x="-1200" y="-1400" width="3200" height="3600" fill="url(#room)"/>
 <rect x="-1200" y="-1400" width="3200" height="3600" fill="url(#wall-fiber)" opacity=".65"/>
 <rect x="28" y="260" width="664" height="850" rx="3" fill="#080807" opacity=".9" filter="url(#large-shadow)"/>
 <rect x="20" y="245" width="680" height="848" fill="url(#wood-frame)" rx="4"/>
 <rect x="32" y="258" width="656" height="822" fill="#1c1915" stroke="#b28d53" strokeOpacity=".45" strokeWidth="2"/>
 <rect x="42" y="268" width="636" height="802" fill="url(#cork)"/>
 <rect x="42" y="268" width="636" height="802" fill="url(#cork-grain)" opacity=".86"/>
 <path d="M42 268H678M42 268V1070" stroke="#100c08" strokeWidth="4" opacity=".65"/>
 <g opacity=".78"><circle cx="29" cy="254" r="2" fill="#ac9267"/><circle cx="691" cy="254" r="2" fill="#ac9267"/><circle cx="29" cy="1084" r="2" fill="#ac9267"/><circle cx="691" cy="1084" r="2" fill="#ac9267"/></g>
 <Label x={57} y={298} size={11} color="#d5c09c">ARCHIVO EDITORIAL / 001</Label>
 <Label x={662} y={298} anchor="end" size={10} color="#cdb48b">NO ES UN EXPEDIENTE OFICIAL</Label>
 <Photo enabled={plates}/>
 <Sheet x={381} y={321} w={264} h={169} angle={4}>
   <Label x={18} y={28} color={red} size={12} bold>UBICACIÓN DEL HALLAZGO</Label>
   <Head x={17} y={77} size={46}>TEPIC</Head>
   <Copy x={19} y={105} size={19} bold>NAYARIT</Copy>
   <path d="M18 117H245" stroke="#8f7957" strokeOpacity=".7"/>
   <Copy x={18} y={142} size={16}>Lomas del Encanto</Copy>
 </Sheet>
 <Sheet x={338} y={508} w={310} h={146} angle={-2} color="#e7d7b4">
   <Label x={19} y={25} size={12} color={red} bold>HALLAZGO / FECHA</Label>
   <Head x={18} y={79} size={43}>04 NOV 2026</Head>
   <Copy x={20} y={113} size={17}>Pareja de origen alemán</Copy>
   <path d="M20 122L216 119" stroke={red} strokeWidth="2.2" opacity=".8"/>
 </Sheet>
 <Sheet x={62} y={575} w={260} h={198} angle={2} color="#cfc1a0">
   <Label x={18} y={27} size={11} color={red} bold>DATOS REPORTADOS</Label>
   <Head x={17} y={75} size={32}>Dos personas</Head>
   <Copy x={18} y={108} size={20}>halladas sin vida</Copy>
   <Copy x={18} y={136} size={20} bold>y abrazadas.</Copy>
   <path d="M17 147L160 144" stroke={red} strokeWidth="2.3"/>
   <Label x={18} y={177} size={10}>REPORTES DEL 4 NOV.</Label>
 </Sheet>
 <Sheet x={364} y={686} w={286} h={164} angle={3} color="#daceb2">
   <Label x={18} y={27} size={11} color={red} bold>INDICIOS INFORMADOS</Label>
   <Copy x={19} y={67} size={24} bold>Sin robo reportado</Copy>
   <Copy x={19} y={100} size={22} bold>Sin ingreso forzado</Copy>
   <path d="M19 112H263" stroke="#8f7957" strokeOpacity=".7"/>
   <Label x={19} y={138} size={10}>DECLARACIONES DE FISCALÍA</Label>
 </Sheet>
 <Sheet x={67} y={815} w={260} h={197} angle={-4} color="#d7c59d">
   <Label x={17} y={27} size={11} color={red} bold>REFERENCIA VECINAL</Label>
   <Head x={17} y={106} size={75}>12 días</Head>
   <Copy x={18} y={139} size={19} bold>de ausencia referida</Copy>
   <Label x={18} y={169} size={10}>NO FECHA DE FALLECIMIENTO</Label>
 </Sheet>
 <Sheet x={361} y={890} w={286} h={130} angle={-3} color="#c5a969">
   <Label x={17} y={27} color="#5a3826" size={11} bold>{revealed?'FISCALÍA / 09–10 NOV':'CIRCUNSTANCIAS'}</Label>
   <Head x={17} y={66} size={revealed?31:29}>{revealed?'Intoxicación':'¿Qué ocurrió?'}</Head>
   <Copy x={17} y={95} size={15}>{showLines?'Suicidio / homicidio':revealed?'Causa informada':'Preguntas pendientes'}</Copy>
 </Sheet>
 {/* Keep cotton threads in margins and gutters; avoid crossing headlines. */}
 <Thread d="M73 350 Q70 320 106 316 L607 309 Q641 310 635 342"/>
 <Thread d="M635 342 Q667 352 665 392 L663 492 Q663 520 638 525"/>
 <Thread d="M73 350 Q48 367 48 420 L48 553 Q48 576 79 589"/>
 <Thread d="M638 525 Q663 537 665 575 L664 667 Q664 695 638 705"/>
 <Thread d="M79 589 Q49 617 50 656 L48 779 Q48 818 83 826"/>
 <Thread d="M638 705 Q658 741 665 788 L665 876 Q666 901 638 907"/>
 <Thread d="M83 826 Q109 795 151 793 L345 793 Q354 795 356 814 L357 869 Q358 882 382 895"/>
 <Thread d="M382 895 Q493 865 638 907"/>
 {[[73,350],[635,342],[638,525],[79,589],[638,705],[83,826],[382,895],[638,907]].map(([x,y],i)=><Pin key={i} x={x} y={y} dark={i===0}/>)}
 <g transform="rotate(-3 360 1040)"><text x="360" y="1048" textAnchor="middle" fontFamily={font} fontStyle="italic" fontSize="13" fill="#d7c5a1">La cronología, no una atribución de responsabilidad.</text></g>
</g>;
const Light:FC<{f:number}>=({f})=><g>
 <path d="M360 -1700V116" stroke="#090807" strokeWidth="8"/>
 <path d="M357 -1700V116" stroke="#5d5544" strokeWidth="1.4" opacity=".6"/>
 <rect x="338" y="104" width="44" height="37" rx="8" fill="url(#metal)"/>
 <path d="M338 132C302 138 281 170 264 204Q360 229 456 204C439 170 418 138 382 132Z" fill="url(#shade-metal)" stroke="#938267" strokeWidth="1"/>
 <ellipse cx="360" cy="205" rx="96" ry="13" fill="#17120c" stroke="#73603e" strokeWidth="1.4"/>
 <ellipse cx="360" cy="205" rx="77" ry="8.5" fill="#cf9c52" opacity=".72"/>
 <ellipse cx="360" cy="204" rx="28" ry="14" fill="#fff1bc"/>
 <ellipse cx="360" cy="204" rx="90" ry="45" fill="url(#bulb-halo)" opacity={.8+.02*Math.sin(f*.5)}/>
 <path d="M316 208L-65 1160H785L404 208Z" fill="url(#light-cone)" opacity=".24"/>
 </g>;
export const InvestigationBoard:FC<{mode?:Mode;duration?:number;guide?:boolean;plates?:boolean}>=({mode='opening',duration=750,guide,plates})=>{
 const frame=useCurrentFrame(),p=clamp(frame/Math.max(1,duration-1));
 const targets:Record<Exclude<Mode,'opening'>,Pose>={indicios:{x:508,y:752,z:2.02,r:-.4},causa:{x:501,y:944,z:2.10,r:.3},lineas:{x:503,y:940,z:2.29,r:0},estado:{x:360,y:686,z:1.13,r:-.2},recap:{x:360,y:677,z:1.03,r:0}};
 const target=mode==='opening'?camera(frame,poses):targets[mode];
 const z=mode==='opening'?target.z:target.z*(mode==='estado'?1.09-.09*smooth(p):.94+.06*smooth(p));
 const move='translate(360 640) rotate('+target.r+') scale('+z+') translate('+(-target.x)+' '+(-target.y)+')';
 const first=mode==='opening',reveal=mode!=='opening'&&mode!=='indicios',showLines=mode==='lineas'||mode==='estado'||mode==='recap';
 const introOpacity=first?1-smooth((frame-100)/45):0;
 const titleOpacity=first?smooth((frame-65)/45)*(1-smooth((frame-205)/35)):0;
 const statusOpacity=mode==='estado'?smooth(p*3):0;
 const focus=first?smooth((frame-115)/120):.85;
 const focusCenter=first?Math.max(0,Math.min(1,(target.x-160)/480)):.55;
 return <AbsoluteFill style={{background:'#080807'}}>
 <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{position:'absolute',inset:0}}>
 <defs>
  <radialGradient id="room" cx=".52" cy=".45" r=".56"><stop stopColor="#453a2b"/><stop offset=".45" stopColor="#29251d"/><stop offset="1" stopColor="#090b0b"/></radialGradient>
  <radialGradient id="cork" cx=".50" cy=".20" r=".92"><stop stopColor="#66513a"/><stop offset=".55" stopColor="#4a3829"/><stop offset="1" stopColor="#292017"/></radialGradient>
  <linearGradient id="wood-frame" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#7f6243"/><stop offset=".3" stopColor="#392b1f"/><stop offset=".6" stopColor="#6a5035"/><stop offset="1" stopColor="#2a2119"/></linearGradient>
  <linearGradient id="metal" x1="0" x2="1"><stop stopColor="#181712"/><stop offset=".45" stopColor="#77634a"/><stop offset=".65" stopColor="#a18a60"/><stop offset="1" stopColor="#24221b"/></linearGradient>
  <linearGradient id="shade-metal" x1="0" x2="1"><stop stopColor="#1d201c"/><stop offset=".33" stopColor="#48463b"/><stop offset=".55" stopColor="#72644a"/><stop offset="1" stopColor="#1c1e1a"/></linearGradient>
  <radialGradient id="bulb-halo"><stop stopColor="#ffe7ab" stopOpacity=".88"/><stop offset=".42" stopColor="#e5a857" stopOpacity=".31"/><stop offset="1" stopColor="#d9a257" stopOpacity="0"/></radialGradient>
  <linearGradient id="light-cone" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f2c78a" stopOpacity=".57"/><stop offset=".7" stopColor="#edc18d" stopOpacity=".10"/><stop offset="1" stopColor="#f5c282" stopOpacity="0"/></linearGradient>
  <radialGradient id="pin-red" cx=".27" cy=".19"><stop stopColor="#d38168"/><stop offset=".45" stopColor="#9e392a"/><stop offset="1" stopColor="#491912"/></radialGradient>
  <radialGradient id="pin-dark" cx=".28" cy=".2"><stop stopColor="#cdb98d"/><stop offset=".5" stopColor="#756343"/><stop offset="1" stopColor="#332e24"/></radialGradient>
  <pattern id="cork-grain" width="127" height="119" patternUnits="userSpaceOnUse">{Array.from({length:190},(_,i)=><ellipse key={i} cx={rand(i+810)*127} cy={rand(i+210)*119} rx={.5+rand(i+19)*2.3} ry={.4+rand(i+93)*1.3} fill={i%3===0?'#9a7956':'#281b10'} opacity={.10+rand(i+191)*.36} transform={'rotate('+Math.round(rand(i+26)*90)+' '+rand(i+810)*127+' '+rand(i+210)*119+')'}/>)}</pattern>
  <pattern id="wall-fiber" width="130" height="109" patternUnits="userSpaceOnUse">{Array.from({length:85},(_,i)=><circle key={i} cx={rand(i+990)*130} cy={rand(i+110)*109} r={.4+rand(i+20)*1.7} fill={i%2?'#71604d':'#090807'} opacity=".18"/>)}</pattern>
  <pattern id="paper-fiber" width="67" height="59" patternUnits="userSpaceOnUse">{Array.from({length:45},(_,i)=><path key={i} d={'M'+rand(i+309)*67+' '+rand(i+603)*59+'h'+(1+rand(i+126)*3)} stroke={i%3?'#8b7852':'#fff1d2'} strokeWidth=".6" opacity=".19"/>)}</pattern>
  <filter id="small-shadow" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="large-shadow" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="12"/></filter>
  <radialGradient id="lens-focus" cx={.46+focusCenter*.08} cy=".53" r=".68"><stop offset=".45" stopColor="#060504" stopOpacity="0"/><stop offset="1" stopColor="#060504" stopOpacity={.26*focus}/></radialGradient>
  <radialGradient id="edge-shade"><stop offset=".25" stopColor="#070807" stopOpacity="0"/><stop offset=".74" stopColor="#080807" stopOpacity=".22"/><stop offset="1" stopColor="#070807" stopOpacity=".88"/></radialGradient>
  <linearGradient id="bottom-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stopColor="#090807" stopOpacity="0"/><stop offset="1" stopColor="#090807" stopOpacity=".94"/></linearGradient>
 </defs>
 <g transform={move}><BoardWorld plates={plates} revealed={reveal} showLines={showLines}/><Light f={frame}/></g>
 <rect width={W} height={H} fill="url(#lens-focus)" pointerEvents="none"/><rect width={W} height={H} fill="url(#edge-shade)" pointerEvents="none"/>
 <rect width={W} height={H} fill="url(#bottom-fade)" pointerEvents="none"/>
 <Dust frame={frame}/>
 {first&&<g opacity={introOpacity}><text x="52" y="113" fontFamily={mono} fontSize="26" fontWeight="700" letterSpacing="2" fill="#e4c990">TEPIC, NAYARIT</text><path d="M52 131H294" stroke="#b24e37" strokeWidth="2"/></g>}
 {first&&<g opacity={titleOpacity}>
   <Label x={360} y={1060} size={13} color="#d8b47e" anchor="middle">EXPEDIENTE 001</Label>
   <Head x={360} y={1118} size={54} color="#f1e6d0" anchor="middle">EL ÚLTIMO ABRAZO</Head>
 </g>}
 {mode==='estado'&&<g opacity={statusOpacity}><rect x="41" y="998" width="638" height="121" fill="#13120f" opacity=".85"/><Copy x={61} y={1040} size={21} color="#e5cda5" bold>Sin resolución pública localizada</Copy><Label x={61} y={1078} size={15} color="#d1b58e">CORTE EDITORIAL · 07 DIC 2026</Label></g>}
 {!first&&mode!=='estado'&&<Label x={360} y={1130} color="#ebd4a4" size={13} anchor="middle">TABLERO EDITORIAL · DATOS REPORTADOS</Label>}
 {guide&&<Label x={360} y={1223} color="#d9bb82" size={12} anchor="middle">LOCUCIÓN GUÍA · NO PUBLICAR</Label>}
 </svg>
 </AbsoluteFill>;
};
