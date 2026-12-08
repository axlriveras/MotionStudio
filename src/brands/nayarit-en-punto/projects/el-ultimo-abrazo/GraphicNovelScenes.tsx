import type {FC,ReactNode} from 'react';
import {AbsoluteFill,Easing,interpolate,useCurrentFrame,useVideoConfig} from 'remotion';

export type GraphicMode='vecinos'|'umbral'|'identidad';
const C={ink:'#111b1c',deep:'#0b1517',paper:'#eee1c4',cream:'#f4e9d4',rust:'#ba4d3d',gold:'#d8b05d',teal:'#496260',darkTeal:'#263b3b',muted:'#afbbb0'};
const mono='DejaVu Sans Mono, monospace',serif='Georgia, Times New Roman, serif',sans='DejaVu Sans, sans-serif';
const easing=Easing.bezier(.22,1,.36,1);
const easeBoth=Easing.bezier(.65,0,.35,1);
const curve=(t:number,a:number,b:number,from=0,to=1,ease=easing)=>interpolate(t,[a,b],[from,to],{easing:ease,extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const wave=(t:number,a:number,b:number)=>Math.sin(Math.PI*curve(t,a,b,0,1,easeBoth));
const seed=(i:number)=>((Math.sin(i*91.35+21.1)*43758.5453)%1+1)%1;
const Grain:FC<{opacity?:number}>=({opacity=.46})=><rect width="720" height="1280" fill="url(#gn-grain)" opacity={opacity} pointerEvents="none"/>;
const Defs:FC=()=><defs>
 <pattern id="gn-grain" width="117" height="121" patternUnits="userSpaceOnUse">{Array.from({length:310},(_,i)=><rect key={i} x={seed(i+170)*117} y={seed(i+821)*121} width={.22+seed(i+72)*1.2} height={.25+seed(i+232)*1.5} fill={i%4===0?'#fff4d6':'#0a1111'} opacity={.14+seed(i+912)*.19}/>)}</pattern>
 <pattern id="gn-halftone" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(29)"><circle cx="2" cy="2" r=".85" fill="#152324" opacity=".37"/></pattern>
 <pattern id="gn-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-31)"><path d="M0 0V8" stroke="#e9d7b1" strokeWidth=".8" opacity=".24"/></pattern>
 <linearGradient id="gn-warm" x1="0" y1="0" x2=".65" y2="1"><stop stopColor="#ddbd84"/><stop offset=".5" stopColor="#c5a474"/><stop offset="1" stopColor="#8a7755"/></linearGradient>
 <linearGradient id="gn-cool" x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#627b73"/><stop offset=".64" stopColor="#3d5553"/><stop offset="1" stopColor="#233839"/></linearGradient>
 <linearGradient id="gn-ink" x1="0" y1="0" x2="1" y2=".3"><stop stopColor="#1e3030"/><stop offset=".55" stopColor="#101c1e"/><stop offset="1" stopColor="#091518"/></linearGradient>
 <linearGradient id="gn-paper" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f3e6c9"/><stop offset=".72" stopColor="#dbcca8"/><stop offset="1" stopColor="#bfae8c"/></linearGradient>
 <radialGradient id="gn-vignette" cx=".5" cy=".38" r=".83"><stop offset=".44" stopColor="#0b1314" stopOpacity="0"/><stop offset="1" stopColor="#081113" stopOpacity=".57"/></radialGradient>
 <filter id="gn-shadow" x="-35%" y="-35%" width="180%" height="180%"><feGaussianBlur stdDeviation="11"/></filter>
 <filter id="gn-soft"><feGaussianBlur stdDeviation="3.4"/></filter>
 <clipPath id="gn-left-portrait"><rect x="50" y="210" width="301" height="482"/></clipPath>
 <clipPath id="gn-right-portrait"><rect x="369" y="210" width="301" height="482"/></clipPath>
</defs>;
// Hand-drawn profile contours intentionally omit facial features. Continuous
// silhouette, no pseudo-realistic joints, no invented likeness.
const Profile:FC<{kind:'woman'|'man'|'older-woman'|'older-man';x:number;y:number;scale:number;flip?:boolean;turn?:number;fill?:string;rim?:string}>=({kind,x,y,scale,flip=false,turn=0,fill=C.deep,rim='#b9af8b'})=>{
 const female=kind==='woman'||kind==='older-woman',older=kind==='older-woman'||kind==='older-man';
 const head=female
 ?'M-62 48C-85 19 -91 -30 -70 -66C-49 -103 4 -114 37 -89C54 -76 63 -55 64 -34L67 -17 80 5Q82 11 72 16L65 20 67 30 61 36 60 49Q57 61 40 64L19 62 18 88 36 102 -38 109 -33 81C-44 77 -55 64 -62 48Z'
 :'M-59 47C-73 21 -77 -23 -62 -57C-46 -90 -7 -107 25 -92C48 -82 57 -63 61 -43L63 -22 75 3Q78 11 68 15L61 19 62 30 57 36 55 51Q48 63 32 62L15 60 17 86 41 105 -42 107 -32 78Q-53 67 -59 47Z';
 const hair=female?'M-63 54C-94 23 -95 -37 -69 -72C-44 -107 8 -115 42 -91Q64 -74 65 -43C45 -49 39 -57 26 -62Q-5 -74 -27 -49Q-38 -29 -38 -1L-35 55 -25 84Q-55 75 -63 54Z':'M-59 47C-78 11 -77 -39 -55 -69Q-31 -104 8 -98Q46 -94 58 -62L62 -43Q39 -61 23 -62Q-6 -77 -28 -53Q-38 -35 -39 -7L-34 45 -28 66Z';
 return <g transform={'translate('+x+' '+y+') scale('+(flip?-scale:scale)+' '+scale+')'}>
  <path d="M-35 84Q-55 101 -109 113Q-163 126 -188 179L-214 345 211 345 184 178Q162 131 111 116L27 84 7 99 -20 99Z" fill={fill}/>
  <path d="M-35 84Q-55 101 -109 113Q-163 126 -188 179" fill="none" stroke={rim} strokeWidth="2.3" strokeOpacity=".73" strokeLinecap="round"/>
  <path d="M-19 112L2 142 30 111M-91 138Q-114 163 -124 212M103 145Q121 167 133 214" fill="none" stroke={rim} strokeWidth="1.2" opacity=".28"/>
  <g transform={'rotate('+turn+' 0 84)'}>
   <path d={head} fill={fill} stroke={rim} strokeWidth="1.6" strokeOpacity=".57"/>
   <path d={hair} fill={older?'#b9bca5':female?'#2b4542':'#263a38'} stroke={rim} strokeWidth=".9" strokeOpacity=".36"/>
   {older&&<path d={hair} fill="url(#gn-halftone)" opacity=".37"/>}
   <path d="M-59 -49Q-34 -93 4 -88M-63 -32Q-49 -60 -30 -72" fill="none" stroke={rim} strokeWidth="1.5" opacity=".46" strokeLinecap="round"/>
  </g>
 </g>;
};
const Caption:FC<{kicker:string;children:ReactNode;t:number;dark?:boolean}>=({kicker,children,t,dark=false})=>{
 const enter=curve(t,.18,.65),line=curve(t,.18,.88);
 return <g opacity={enter} transform={'translate(0 '+(12*(1-enter))+')'}>
  <path d="M54 852H666" stroke={dark?C.ink:C.paper} strokeOpacity=".28"/>
  <path d="M54 852H111" stroke={C.rust} strokeWidth="4" pathLength="1" strokeDasharray="1" strokeDashoffset={1-line}/>
  <text x="54" y="897" fontFamily={mono} fontSize="19" letterSpacing="2" fill={dark?C.rust:C.gold} fontWeight="bold">{kicker}</text>
  {children}
 </g>;
};
const Label:FC<{text:string;guide?:boolean;dark?:boolean}>=({text,guide,dark=false})=><g>
 <rect x="50" y="1074" width="620" height="38" rx="2" fill={dark?'#e3d4b3':'#162526'} opacity=".95"/>
 <text x="360" y="1099" textAnchor="middle" fontFamily={mono} fontSize="14" fontWeight="bold" fill={dark?C.ink:'#d8d3be'}>{text}</text>
 {guide&&<text x="360" y="1190" textAnchor="middle" fontFamily={mono} fontSize="14" fill={dark?C.ink:C.muted}>LOCUCIÓN GUÍA · NO PUBLICAR</text>}
 </g>;
// A silhouette behind a lit window; gesture is drawn as one continuous
// contour in shadow, not individual limbs. The movement is editorial metaphor.
const Neighbors:FC<{t:number}>=({t})=>{
 const look=curve(t,.35,1.25,-8,7,easeBoth),gesture=wave(t,.95,3.0),response=wave(t,2.1,3.65);
 const pan=curve(t,0,6,0,1,easeBoth);
 const e=curve(t,3.05,3.57);
 return <>
  <rect width="720" height="1280" fill={C.ink}/>
  <g transform={'translate('+(-12*pan)+' 0)'}>
   <path d="M0 0H720V830H0Z" fill="url(#gn-cool)"/>
   <path d="M0 0H185L335 820H0Z" fill="#172b2d" opacity=".48"/>
   <path d="M720 0H653L555 830H720Z" fill="#1b3031" opacity=".68"/>
   <path d="M115 104H608V755H115Z" fill="#142425"/>
   <path d="M136 123H588V730H136Z" fill="url(#gn-warm)"/>
   <path d="M136 123H588V730H136Z" fill="url(#gn-halftone)" opacity=".55"/>
   <path d="M360 123H376V730H360Z" fill="#344442" opacity=".82"/>
   <path d="M136 416H588V432H136Z" fill="#344442" opacity=".72"/>
   <path d="M136 123L480 123 588 381V730H535Z" fill="#f8ddb0" opacity=".16"/>
   <g opacity=".69" filter="url(#gn-soft)">
    <Profile kind="man" x={488} y={358} scale={.93} flip turn={-response*9} fill="#334440" rim="#9b9977"/>
   </g>
   <path d="M115 730H608V763H115Z" fill="#233535"/>
   <path d="M0 788L720 756V830H0Z" fill="#142425"/>
  </g>
  <g transform={'translate('+(7-25*pan)+' '+(5-4*gesture)+')'}>
   <Profile kind="woman" x={166} y={365} scale={1.63} turn={look} fill={C.deep} rim="#d5b987"/>
   <g transform={'translate(257 587) rotate('+(-12-49*gesture)+')'}>
    <path d="M-20 -24Q1 -39 19 -17L40 83 92 89Q106 96 97 112L84 119 18 116Q-2 109 -10 89L-35 19Q-43 -9 -20 -24Z" fill={C.deep}/>
    <path d="M-20 -24Q1 -39 19 -17L40 83 92 89" stroke="#c8ad7e" strokeWidth="2.1" strokeOpacity=".7" fill="none" strokeLinecap="round"/>
   </g>
  </g>
  <path d="M0 771L720 736V1280H0Z" fill={C.ink}/>
  <path d="M0 782L720 747" stroke="#bca67a" strokeOpacity=".18" strokeWidth="2"/>
  <g opacity={e} transform={'translate(0 '+(14*(1-e))+')'}>
   <rect x="485" y="171" width="130" height="45" fill={C.rust}/>
   <text x="550" y="201" textAnchor="middle" fontFamily={mono} fontSize="17" fill={C.cream} fontWeight="bold">04 NOV</text>
  </g>
  <Caption kicker="ALERTA VECINAL" t={t}>
   <text x="54" y="962" fontFamily={serif} fontWeight="bold" fontSize="48" fill={C.cream}>Un olor llamó</text>
   <text x="54" y="1015" fontFamily={serif} fontWeight="bold" fontSize="48" fill={C.cream}>la atención.</text>
  </Caption>
  <Label text="ESCENA ILUSTRATIVA · NO SON TESTIGOS REALES"/>
 </>;
};
// Editorial observer at an archive table. Animation is driven by a paper
// reveal and reading posture, not a simulated action of an actual investigator.
const ObserverBack:FC<{x:number;y:number;scale:number;tilt?:number;rim?:string}>=({x,y,scale,tilt=0,rim='#ba9e70'})=><g transform={'translate('+x+' '+y+') scale('+scale+')'}>
 <path d="M-31 57L-42 80Q-70 90 -115 109Q-159 130 -185 205L-207 364H207L185 205Q159 130 115 109L43 80 30 57Z" fill="url(#gn-ink)"/>
 <path d="M-42 80Q-70 90 -115 109Q-159 130 -185 205M43 80L115 109Q159 130 185 205" stroke={rim} strokeWidth="2.4" strokeOpacity=".58" fill="none"/>
 <g transform={'rotate('+tilt+' 0 78)'}>
  <path d="M-64 -9C-68 -43 -52 -77 -24 -89Q7 -102 36 -83Q70 -61 67 -21L61 19 43 49 30 62 29 80 -32 80 -32 60 -52 41Z" fill="#4c5143"/>
  <path d="M-64 -9C-68 -43 -52 -77 -24 -89Q7 -102 36 -83Q70 -61 67 -21L61 17Q37 37 4 36L-38 31 -59 10Z" fill="#132426" stroke={rim} strokeOpacity=".56" strokeWidth="1.8"/>
  <path d="M-56 -38Q-35 -81 3 -82" fill="none" stroke={rim} strokeOpacity=".39" strokeWidth="2.4"/>
 </g>
 <path d="M-41 80Q0 103 42 80L62 102Q0 130 -62 102Z" fill="#293b3b"/>
 <path d="M0 124V350" stroke="#5f6c5b" strokeOpacity=".24" strokeWidth="1.2"/>
 </g>;
const PaperDetail:FC<{t:number}>=({t})=>{
 const e=curve(t,0,.58),slide=curve(t,.16,1.3,1,0,easeBoth),turn=curve(t,.7,2.15,0,1,easeBoth),settle=curve(t,2.15,2.6);
 const left=462-313*turn,top=305-49*wave(t,.7,2.15);
 return <>
 <rect width="720" height="1280" fill="#243a3a"/>
 <path d="M0 50L720 0V812L0 868Z" fill="#52615a"/>
 <path d="M0 50L720 0V812L0 868Z" fill="url(#gn-halftone)" opacity=".48"/>
 <path d="M0 80L720 20" stroke="#92a18d" strokeOpacity=".22"/>
 <g transform={'translate('+(52*slide)+' '+(-30*slide)+') rotate(-7 360 440)'} opacity={e}>
  <rect x="110" y="210" width="525" height="554" fill="#091618" opacity=".6" transform="translate(13 17)" filter="url(#gn-shadow)"/>
  <path d="M86 222H277L300 194H599L640 738H86Z" fill="#a9936e"/>
  <path d="M115 239H610V721H115Z" fill="#d4c29e"/>
  <path d="M128 250H592V705H128Z" fill="url(#gn-paper)" stroke="#a29271" strokeWidth="1.1"/>
  <text x="147" y="294" fontFamily={mono} fontSize="15" fontWeight="bold" fill="#625b48">ARCHIVO EDITORIAL</text>
  <path d="M148 312H568" stroke="#675e4b" strokeWidth="1.2" opacity=".62"/>
  <text x="147" y="378" fontFamily={serif} fontSize="46" fontWeight="bold" fill={C.ink}>Expediente</text>
  <text x="148" y="434" fontFamily={sans} fontSize="43" fontWeight="bold" fill={C.rust}>001</text>
  <path d="M147 467H564M147 490H535M147 513H560M147 536H491M147 559H554M147 582H518" stroke="#7f775f" strokeOpacity=".42" strokeWidth="2"/>
  <rect x="147" y="616" width="108" height="3" fill={C.rust} opacity={settle}/>
  <path d={'M363 250Q'+(left+44)+' '+top+' '+(left+119)+' 258L'+(left+119)+' 699Q'+(left+28)+' '+(715-24*turn)+' 363 704Z'} fill="#182222" filter="url(#gn-shadow)" opacity={.45*(1-settle)}/>
  <path d={'M363 248Q'+(left-2)+' '+top+' '+(left+111)+' 251L'+(left+111)+' 693Q'+(left+11)+' '+(711-23*turn)+' 363 704Z'} fill="url(#gn-paper)" opacity={1-settle} stroke="#998969" strokeWidth="1.2"/>
  <path d="M363 249V705" stroke="#9a8868" strokeOpacity={1-settle} strokeWidth="1.5"/>
 </g>
 <g transform={'translate('+(-curve(t,0,1.3,0,42))+' 0)'}>
  <path d="M-50 520Q65 482 160 534L216 658 91 765 -48 715Z" fill="#142627"/>
  <path d="M159 534L200 590 217 658 178 686 132 604Z" fill="#334d49"/>
  <path d="M178 686L192 655Q196 641 214 630L244 610Q255 602 264 613Q268 622 258 630L235 649 270 644Q290 641 289 656L279 674 241 693 212 708Z" fill="#b89d74" stroke="#d0bc98" strokeWidth="1.8"/>
 </g>
 <path d="M0 811L720 773V1280H0Z" fill={C.ink}/>
 </>;
};
const Investigation:FC<{t:number}>=({t})=>{
 const push=curve(t,0,2.6,0,1,easeBoth),scan=wave(t,.3,2.1);
 return <>
 {t<2.6?<>
  <rect width="720" height="1280" fill="#182c2e"/>
  <g transform={'translate(360 424) scale('+(1+.05*push)+') translate(-360 -424)'}>
   <path d="M0 0H720V774L0 825Z" fill="url(#gn-cool)"/>
   <path d="M0 0H720L582 202H139Z" fill="#233d3c"/>
   <path d="M0 0L139 202V714L0 825Z" fill="#1b3032"/>
   <path d="M720 0L582 202V714L720 774Z" fill="#243b3c"/>
   <path d="M139 202H582V714H139Z" fill="url(#gn-warm)"/>
   <path d="M139 202H582V714H139Z" fill="url(#gn-halftone)" opacity=".54"/>
   <path d="M153 218H568V700H153Z" fill="none" stroke="#695f49" strokeWidth="10"/>
   <path d="M0 680L720 625V800L0 850Z" fill="#51635b"/>
   <path d="M0 680L720 625" stroke="#b9b795" strokeWidth="3" strokeOpacity=".45"/>
   <path d="M386 552L594 538 647 650 418 668Z" fill="url(#gn-paper)" stroke="#9b947b" strokeWidth="2"/>
   <path d="M413 574L564 566M424 591L576 582M437 607L568 600" stroke="#746b54" strokeOpacity=".6" strokeWidth="1.5"/>
   <ObserverBack x={238+17*push} y={421} scale={1.68} tilt={-9+scan*13}/>
   <path d="M0 765L720 738V1280H0Z" fill={C.ink}/>
  </g>
 </>:<PaperDetail t={t-2.6}/>}
 <Caption kicker="LA INVESTIGACIÓN" t={t}>
  <text x="54" y="962" fontFamily={serif} fontWeight="bold" fontSize="47" fill={C.cream}>Una historia</text>
  <text x="54" y="1015" fontFamily={serif} fontWeight="bold" fontSize="47" fill={C.cream}>por esclarecer.</text>
 </Caption>
 <Label text="OBSERVADOR FICTICIO · ESCENA EDITORIAL"/>
 </>;
};
const Identity:FC<{t:number}>=({t})=>{
 const a=curve(t,.15,.95),b=curve(t,.92,1.72),hold=curve(t,2.1,2.8),push=curve(t,0,8,0,1,easeBoth);
 return <>
 <defs>
  <clipPath id="gn-first-reveal"><rect x="50" y="210" width={301*a} height="482"/></clipPath>
  <clipPath id="gn-second-reveal"><rect x="369" y="210" width={301*b} height="482"/></clipPath>
 </defs>
 <rect width="720" height="1280" fill={C.paper}/>
 <path d="M0 0H720V190H0Z" fill={C.ink}/>
 <text x="53" y="145" fontFamily={mono} fontSize="18" letterSpacing="1.5" fill={C.gold} fontWeight="bold">IDENTIDAD · DATOS REPORTADOS</text>
 <rect x="50" y="210" width="301" height="482" fill="#b9b6a1"/>
 <rect x="369" y="210" width="301" height="482" fill="#c1ab84"/>
 <g clipPath="url(#gn-first-reveal)">
  <rect x="50" y="210" width="301" height="482" fill="url(#gn-cool)"/>
  <circle cx="186" cy="405" r="137" fill="#b5c0aa" opacity=".21"/>
  <g clipPath="url(#gn-left-portrait)">
   <Profile kind="older-man" x={192-8*push} y={417} scale={1.57+.035*push} turn={curve(t,.35,1.4,-6,0,easeBoth)} fill={C.deep} rim="#c4c4a5"/>
  </g>
  <rect x="50" y="210" width="301" height="482" fill="url(#gn-halftone)" opacity=".27"/>
 </g>
 <g clipPath="url(#gn-second-reveal)">
  <rect x="369" y="210" width="301" height="482" fill="url(#gn-warm)"/>
  <circle cx="530" cy="407" r="137" fill="#f8dfaa" opacity=".25"/>
  <g clipPath="url(#gn-right-portrait)">
   <Profile kind="older-woman" x={528+8*push} y={430} scale={1.53+.035*push} flip turn={curve(t,1,2.05,-5,0,easeBoth)} fill={C.deep} rim="#f0d9a7"/>
  </g>
  <rect x="369" y="210" width="301" height="482" fill="url(#gn-halftone)" opacity=".27"/>
 </g>
 <g opacity={a} transform={'translate(0 '+(16*(1-a))+')'}>
  <rect x="50" y="711" width="301" height="2" fill="#817c65"/>
  <text x="50" y="782" fontFamily={serif} fontSize="47" fontWeight="bold" fill={C.ink}>Jürgen</text>
  <text x="52" y="838" fontFamily={sans} fontSize="38" fontWeight="bold" fill={C.rust}>70</text>
  <text x="115" y="836" fontFamily={mono} fontSize="21" fill={C.ink}>AÑOS</text>
 </g>
 <g opacity={b} transform={'translate(0 '+(16*(1-b))+')'}>
  <rect x="369" y="711" width="301" height="2" fill="#817c65"/>
  <text x="369" y="782" fontFamily={serif} fontSize="47" fontWeight="bold" fill={C.ink}>Brigitte</text>
  <text x="371" y="838" fontFamily={sans} fontSize="38" fontWeight="bold" fill={C.rust}>64</text>
  <text x="434" y="836" fontFamily={mono} fontSize="21" fill={C.ink}>AÑOS</text>
 </g>
 <g opacity={hold}>
  <path d="M50 888H670" stroke="#827b65" strokeOpacity=".6"/>
  <text x="50" y="943" fontFamily={sans} fontSize="29" fontWeight="bold" fill={C.ink}>Dos personas de origen alemán.</text>
  <text x="50" y="988" fontFamily={mono} fontSize="17" fill="#635b49">La Jornada · 5 nov 2026</text>
 </g>
 <Label text="ILUSTRACIONES SIMBÓLICAS · NO RETRATOS REALES" dark/>
 </>;
};
export const GraphicNovelScenes:FC<{mode:GraphicMode;duration:number;guide?:boolean}>=({mode,guide})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps;
 const light=mode==='identidad';
 return <AbsoluteFill style={{background:light?C.paper:C.ink}}>
  <svg viewBox="0 0 720 1280" width="100%" height="100%">
   <Defs/>
   {mode==='vecinos'?<Neighbors t={t}/>:mode==='umbral'?<Investigation t={t}/>:<Identity t={t}/>}
   {!light&&<rect width="720" height="1280" fill="url(#gn-vignette)" opacity=".43" pointerEvents="none"/>}
   <Grain opacity={light?.35:.57}/>
   {guide&&<text x="360" y="1190" textAnchor="middle" fontFamily={mono} fontSize="14" fontWeight="bold" fill={light?C.ink:C.muted}>LOCUCIÓN GUÍA · NO PUBLICAR</text>}
  </svg>
 </AbsoluteFill>;
};
// Same graphic observer motif, placed at the very edge so the board is
// unobstructed. The character clears before the opening title appears.
export const GraphicObserver:FC<{duration:number}>=({duration})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps;
 const exit=curve(t,.28,1.38,0,1,easeBoth);
 return <AbsoluteFill style={{pointerEvents:'none'}}>
 <svg viewBox="0 0 720 1280" width="100%" height="100%">
  <Defs/>
  <g opacity={1-exit} transform={'translate('+(-90-210*exit)+' 0)'}>
   <ObserverBack x={84} y={780} scale={1.26} tilt={-7+exit*9} rim="#8f805f"/>
  </g>
 </svg>
 </AbsoluteFill>;
};
