import type {FC,ReactNode} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {Arm,FileProp,WalkingLegs,bodyPose,walkingPose,sample,type Role} from './CharacterRig';

export type CharacterMode='vecinos'|'umbral'|'identidad';
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const ease=(n:number)=>{const t=clamp(n);return t*t*(3-2*t);};
const rnd=(i:number)=>((Math.sin(i*127.1+49.3)*43758.5453)%1+1)%1;
const mono='DejaVu Sans Mono, monospace',serif='Georgia, Times New Roman, serif';
const gold='#c7aa79',cream='#e8dfcc';
type ActorKind='editor'|'man'|'woman'|'neighbor'|'neighbor-man';
type ActorProps={kind:ActorKind;x:number;y:number;scale?:number;mirror?:boolean;frame:number;edge?:number;tilt?:number;role?:Role;bust?:boolean};
const Actor:FC<ActorProps>=({kind,x,y,scale=1,mirror=false,frame,edge=1,tilt=0,role='portrait',bust=false})=>{
 const {fps}=useVideoConfig(),t=frame/fps;
 const pose=bodyPose(t,role,kind==='woman'?1.3:0);
 const older=kind==='man'||kind==='woman',female=kind==='woman'||kind==='neighbor';
 const shirt=kind==='editor'?'url(#editor-coat)':female?'url(#woman-coat)':'url(#man-coat)';
 const profile=female?'M-52 9C-62 -25 -51 -61 -24 -70C5 -84 38 -66 47 -44L52 -23 62 -3 56 5 56 16 48 24 48 36 39 45 22 49 20 71 31 84 -35 86 -30 64 -39 49C-55 34 -57 24 -52 9Z':'M-49 7C-57 -23 -48 -52 -25 -64C1 -78 31 -69 43 -47L48 -31 50 -13 61 5 55 10 54 21 46 26 45 36 35 45 21 47 19 68 33 85 -33 83 -29 63 -40 46C-48 34 -50 19 -49 7Z';
 const hair=female?'M-51 19C-68 -2 -64 -39 -47 -59C-27 -82 8 -83 33 -66C46 -57 51 -43 50 -30C42 -40 35 -46 20 -48C8 -52 -1 -48 -10 -44L-20 -22 -31 9 -32 45 -25 65 -43 54C-59 45 -62 35 -51 19Z':'M-50 6C-60 -18 -52 -50 -28 -64C-5 -76 26 -71 42 -51L49 -29 38 -43 24 -44 13 -41 -5 -50 -23 -37 -32 -13 -35 7 -37 29 -49 16Z';
 const shoulder=female?'M-35 67C-59 80 -91 91 -108 112Q-111 143 -91 183L-93 435H93L91 183Q110 143 105 112C82 89 52 79 22 63L15 79 -19 79Z':'M-36 67C-60 78 -94 91 -111 112Q-111 143 -94 184L-101 435H101L94 184Q111 143 111 112C86 90 54 80 22 65L15 81 -19 81Z';
 return <g transform={'translate('+(x+pose.shift)+' '+(y-pose.breath)+') scale('+(mirror?-scale:scale)+' '+scale+') rotate('+(tilt+pose.lean)+' 0 160)'}>
  <path d={shoulder} fill="#080b0c" opacity=".72" transform="translate(9 10)" filter="url(#actor-shadow)"/>
  {!bust&&<Arm side={-1} pose={pose} fill={shirt}/>}
  <path d={shoulder} fill={shirt} stroke="#a69270" strokeWidth="1.2" strokeOpacity={.15*edge} strokeLinejoin="round"/>
  <g transform={'translate(0 '+(-pose.breath*.3)+') rotate('+pose.head+' 0 66)'}>
  <path d={profile} fill={older?'url(#older-skin)':'url(#actor-skin)'} stroke="#c7ab80" strokeWidth="1.1" strokeOpacity={.27*edge}/>
  <path d={hair} fill={older?'url(#silver-hair)':'url(#dark-hair)'} stroke="#cfb897" strokeWidth="1.25" strokeOpacity={older?.35*edge:.13*edge}/>
  {older&&<g fill="none" stroke="#dbd0b8" strokeOpacity=".16" strokeLinecap="round">{Array.from({length:11},(_,i)=><path key={i} d={'M'+(-46+i*5)+' '+(-34-i*.9)+'Q'+(-34+i*5)+' '+(-63+i*.5)+' '+(-14+i*4)+' '+(-61+i*.35)} strokeWidth={.65+rnd(i+230)*.5}/>)}</g>}
  </g>
  {kind==='editor'&&<g><path d="M-39 67L-49 93 -10 119 0 89 12 118 43 88 23 67 17 82 -18 82Z" fill="#151b1d" stroke="#57605a" strokeOpacity=".33"/><path d="M0 119L-8 259 -6 435" stroke="#090d10" strokeWidth="2" opacity=".7" fill="none"/></g>}
  {female?<path d="M-35 79Q0 109 36 78M-90 122Q-65 147 -61 213M92 122Q65 147 64 212" fill="none" stroke="#999187" strokeWidth="1.6" opacity=".24"/>:<path d="M-39 79L0 117 36 79M-115 121L-90 173M113 123L92 173" stroke="#a99f86" strokeWidth="1.4" opacity=".21" fill="none"/>}
  {!bust&&<Arm side={1} pose={pose} fill={shirt} active={role==='speaker'||role==='listener'} skin={older?'#8f836c':'#a18b68'}/>}
  <path d="M-77 173Q-63 228 -72 315M77 173Q63 228 72 315" stroke="#080c0d" strokeWidth="3" strokeLinecap="round" opacity=".19" fill="none"/>
  <path d="M-107 113Q-129 129 -137 177M40 79L97 104" fill="none" stroke="#ccad7e" strokeWidth="2.1" strokeLinecap="round" opacity={.19*edge}/>
 </g>;
};
// Back view for a recurring editorial narrator. No uniform, weapon, badge, face or
// suggestion that this actor participated in the real investigation.
const Observer:FC<{x:number;y:number;scale:number;frame:number;fullBody?:boolean;file?:boolean}>=({x,y,scale,frame,fullBody=false,file=false})=>{
 const {fps}=useVideoConfig(),t=frame/fps,pose=bodyPose(t,'editor');
 const walk=walkingPose(t),travel=fullBody?walk.travel:0,bob=fullBody?walk.bob:0;
 const torso=fullBody?"M-24 31L-29 76Q-66 89 -105 111L-113 175 -94 229 -87 350 -94 368 94 368 87 350 94 229 113 175 105 111Q65 89 30 76L25 31Z":"M-24 31L-29 76Q-60 87 -102 108C-130 123 -154 153 -158 208L-183 419 178 419 158 208C154 153 130 123 102 108L30 76 25 31Z";
 const reveal=sample(t,[[0,0],[2.15,0],[2.65,1],[3.08,0],[6,0]]);
 return <g transform={'translate('+x+' '+y+') scale('+scale+')'}>
 {fullBody&&<><ellipse cx={travel} cy="423" rx="90" ry="10" fill="#060b0b" opacity=".44" filter="url(#actor-shadow)"/><WalkingLegs seconds={t} fill="url(#editor-coat)"/></>}
 <g transform={'translate('+(travel+pose.shift)+' '+(-bob-pose.breath)+') rotate('+pose.lean+' 0 203)'}>
 <g transform={fullBody?'scale(.78 .55)':''}>
  <path d={torso} fill="#111817" opacity=".75" filter="url(#actor-shadow)" transform="translate(8 9)"/>
  <path d={torso} fill="url(#editor-coat)" stroke="#b39e77" strokeOpacity=".18" strokeWidth="1.8"/>
  <Arm side={-1} pose={pose} fill="url(#editor-coat)"/>
  <g transform={'rotate('+pose.head+' 0 58)'+(fullBody?' translate(0 58) scale(1.16 1.28) translate(0 -58)':'')}>
  <path d="M-50 2C-62 -28 -55 -58 -31 -73C-5 -90 29 -84 47 -63C61 -45 60 -16 52 6L47 29 29 52 18 60 -21 57 -42 31Z" fill="url(#actor-skin)" stroke="#c6b28a" strokeOpacity=".26" strokeWidth="1.4"/>
  <path d="M-50 7C-62 -20 -60 -54 -38 -72C-12 -91 26 -88 46 -68C58 -54 60 -34 57 -17L50 4 39 25 24 35 4 37 -20 34 -42 25Z" fill="url(#dark-hair)" stroke="#9b9177" strokeOpacity=".24" strokeWidth="1.3"/>
  </g>
  <path d="M-31 71Q0 94 33 72L51 91Q0 120 -51 91Z" fill="#202825" stroke="#7d826f" strokeOpacity=".24"/>
  <path d="M-100 110Q-128 131 -139 192M102 110Q127 131 139 192M-110 169L-124 310M110 169L124 310" fill="none" stroke="#98a49b" opacity=".22" strokeWidth="2"/>
  <path d={fullBody?"M0 105V363":"M0 105V414"} fill="none" stroke="#0a1110" opacity=".6" strokeWidth="1.3"/>
  <Arm side={1} pose={pose} fill="url(#editor-coat)" active={file}>{file&&<FileProp turn={reveal}/>}</Arm>
 </g></g></g>;
};
const Defs:FC=()=><defs>
 <radialGradient id="human-room" cx=".60" cy=".37" r=".74"><stop stopColor="#576052"/><stop offset=".40" stopColor="#303932"/><stop offset=".83" stopColor="#141d1d"/><stop offset="1" stopColor="#0b1213"/></radialGradient>
 <linearGradient id="human-window" x1="0" y1="0" x2=".5" y2="1"><stop stopColor="#d2c4a1"/><stop offset=".42" stopColor="#7f8779"/><stop offset="1" stopColor="#343d36"/></linearGradient>
 <linearGradient id="human-hall" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#171e1d"/><stop offset=".56" stopColor="#262d27"/><stop offset="1" stopColor="#0a1112"/></linearGradient>
 <linearGradient id="editor-coat" x1="0" y1="0" x2="1" y2=".6"><stop stopColor="#283330"/><stop offset=".22" stopColor="#202b28"/><stop offset=".70" stopColor="#121b1b"/><stop offset="1" stopColor="#0d1516"/></linearGradient>
 <linearGradient id="man-coat" x1="0" y1="0" x2="1" y2=".4"><stop stopColor="#4a4c41"/><stop offset=".28" stopColor="#303b36"/><stop offset="1" stopColor="#121b1c"/></linearGradient>
 <linearGradient id="woman-coat" x1="0" y1="0" x2="1" y2=".65"><stop stopColor="#655d4b"/><stop offset=".28" stopColor="#3e4940"/><stop offset=".88" stopColor="#202a28"/><stop offset="1" stopColor="#131b1d"/></linearGradient>
 <linearGradient id="actor-skin" x1="0" y1="0" x2="1" y2=".32"><stop stopColor="#84715a"/><stop offset=".22" stopColor="#544b3d"/><stop offset=".75" stopColor="#2b302a"/><stop offset="1" stopColor="#1b2423"/></linearGradient>
 <linearGradient id="older-skin" x1="0" y1="0" x2="1" y2=".32"><stop stopColor="#91816a"/><stop offset=".26" stopColor="#645948"/><stop offset=".78" stopColor="#343c34"/><stop offset="1" stopColor="#26312c"/></linearGradient>
 <linearGradient id="dark-hair" x1="0" y1="0" x2="1" y2=".4"><stop stopColor="#504d42"/><stop offset=".3" stopColor="#2e3530"/><stop offset="1" stopColor="#101a1a"/></linearGradient>
 <linearGradient id="silver-hair" x1="0" y1="0" x2="1" y2=".4"><stop stopColor="#b3ae99"/><stop offset=".24" stopColor="#858577"/><stop offset=".72" stopColor="#4f5b52"/><stop offset="1" stopColor="#25342e"/></linearGradient>
 <linearGradient id="human-floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0b1112" stopOpacity="0"/><stop offset=".54" stopColor="#0b1112" stopOpacity=".42"/><stop offset="1" stopColor="#0b1112" stopOpacity=".98"/></linearGradient>
 <radialGradient id="human-vignette"><stop offset=".38" stopColor="#0a0f10" stopOpacity="0"/><stop offset="1" stopColor="#080d0e" stopOpacity=".62"/></radialGradient>
 <filter id="actor-shadow" x="-25%" y="-25%" width="150%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
 <filter id="human-background-blur"><feGaussianBlur stdDeviation="8"/></filter>
 <pattern id="human-grain" width="121" height="107" patternUnits="userSpaceOnUse">{Array.from({length:205},(_,i)=><circle key={i} cx={rnd(i+320)*121} cy={rnd(i+892)*107} r={.18+rnd(i+919)*.75} fill={i%3?'#b9b29e':'#050b0c'} opacity={.06+rnd(i+140)*.13}/>)}</pattern>
</defs>;
const SceneLight:FC=()=><>
 <rect width="720" height="1280" fill="url(#human-vignette)"/>
 <rect y="765" width="720" height="515" fill="url(#human-floor)"/>
 <rect width="720" height="1280" fill="url(#human-grain)" opacity=".57"/>
</>;
const Title:FC<{label:string;lines:string[];fade:number;note?:string;children?:ReactNode}>=({label,lines,fade,note,children})=><g opacity={fade} transform={'translate(0 '+(12*(1-fade))+')'}>
 <text x="52" y="832" fontFamily={mono} fontSize="17" letterSpacing="1.4" fill={gold}>{label}</text>
 <path d="M52 851H110" stroke="#a9503d" strokeWidth="2.4" pathLength="1" strokeDasharray="1" strokeDashoffset={1-fade}/>
 {lines.map((s,i)=><text key={s} x="52" y={916+i*49} fontFamily={serif} fontSize="41" fontWeight="bold" fill={cream}>{s}</text>)}
 {note&&<text x="52" y="1036" fontFamily={mono} fontSize="15" fill="#c4b9a3">{note}</text>}
 {children}
</g>;
const Neighbors:FC<{f:number;p:number;fade:number}>=({f,p,fade})=>{
 const {fps}=useVideoConfig(),t=f/fps;
 const camera=sample(t,[[0,0],[.7,0],[2.2,1],[4.1,1],[5.8,.45]]);
 return <>
 <rect width="720" height="1280" fill="url(#human-room)"/>
 <g transform={'translate('+(-11+18*p)+' 0)'} filter="url(#human-background-blur)">
  <rect x="0" y="124" width="365" height="620" fill="#151e1d"/>
  <rect x="37" y="147" width="293" height="559" fill="url(#human-window)" opacity=".76"/>
  <path d="M181 147V706M37 423H330" stroke="#38483e" strokeWidth="14"/>
  <rect x="350" y="124" width="28" height="630" fill="#26352f"/>
  <path d="M390 124H720V744H390Z" fill="#25312c"/>
  <path d="M410 145L700 230V700L410 747Z" fill="#333d33" opacity=".52"/>
 </g>
 <g transform={'translate('+(-8*camera)+' 0)'}>
  <Actor kind="neighbor-man" x={555} y={417} scale={1.29} mirror frame={f} edge={.7} tilt={-2} role="listener"/>
  <Actor kind="neighbor" x={145} y={350} scale={1.27} frame={f} edge={1} tilt={1.4} role="speaker"/>
 </g>
 <SceneLight/>
 <Title label="ALERTA VECINAL" lines={['Un olor llamó','la atención.']} fade={fade} note="Reporte del 4 de noviembre"/>
 </>;
};
// Cutaway of the editorial narrator sorting a blank illustrative file, not evidence.
const DeskDetail:FC<{t:number}>=({t})=>{
 const open=sample(t,[[0,0],[.25,0],[.85,1],[1.55,1],[2.2,.15],[3.6,.15]]);
 const hand=sample(t,[[0,0],[.32,1],[.92,1],[1.5,.25],[2.15,0],[3.6,0]]);
 const drift=sample(t,[[0,0],[3.6,1]]);
 const edge=468-240*open,top=348-32*open;
 return <>
 <defs>
  <radialGradient id="desk-light" cx=".45" cy=".36" r=".7"><stop stopColor="#73634c"/><stop offset=".6" stopColor="#2f3028"/><stop offset="1" stopColor="#121b1b"/></radialGradient>
  <linearGradient id="file-paper" x1="0" y1="0" x2="1" y2=".2"><stop stopColor="#c6b597"/><stop offset=".5" stopColor="#e5d7ba"/><stop offset="1" stopColor="#a99c7e"/></linearGradient>
  <linearGradient id="hand-light" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#baa17b"/><stop offset=".5" stopColor="#796951"/><stop offset="1" stopColor="#48483b"/></linearGradient>
  <linearGradient id="page-turn" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#d8c7a5"/><stop offset=".62" stopColor="#e7d8b9"/><stop offset="1" stopColor="#ae9a78"/></linearGradient>
 </defs>
 <rect width="720" height="1280" fill="url(#desk-light)"/>
 <g opacity=".17">{Array.from({length:28},(_,k)=><path key={k} d={'M0 '+(k*47)+'Q360 '+(k*47+12)+' 720 '+(k*47-7)} stroke="#b4a183" strokeWidth="1" fill="none"/>)}</g>
 <g transform={'translate('+(5-10*drift)+' '+(-5*drift)+') rotate(-5 360 530)'}>
  <path d="M94 286H609V762H94Z" fill="#060a0a" opacity=".54" filter="url(#actor-shadow)" transform="translate(13 15)"/>
  <path d="M80 292H294L311 261H574L616 729H80Z" fill="#8d7954" stroke="#bdac83" strokeWidth="2"/>
  <path d="M103 306H597V712H103Z" fill="#b0a080"/>
  <path d="M119 326L580 320 588 697 115 703Z" fill="url(#file-paper)"/>
  <path d="M139 364H351M139 380H560M139 392H560" fill="none" stroke="#887a60" strokeOpacity=".55" strokeWidth="1.4"/>
  <text x="143" y="354" fontFamily={mono} fontSize="13" fill="#6e513f">ARCHIVO EDITORIAL · EXPEDIENTE 001</text>
  <path d="M149 447H550M149 475H495M149 503H533M149 531H512M149 559H551M149 587H430" fill="none" stroke="#8b806a" strokeOpacity=".27" strokeWidth="1.4"/>
  <path d={'M361 330Q'+(edge+24)+' '+(top+12)+' '+(edge+115)+' 340L'+(edge+115)+' 690Q'+(edge+14)+' '+(707-28*open)+' 361 698Z'} fill="#191c17" opacity={.24+.24*open} filter="url(#actor-shadow)"/>
  <path d={'M361 327Q'+(edge-24)+' '+(top-22)+' '+(edge+115)+' 330L'+(edge+115)+' 686Q'+(edge-10)+' '+(704-30*open)+' 361 697Z'} fill="url(#page-turn)" stroke="#a99b7c" strokeWidth="1.2"/>
  <path d={'M361 328V696'} stroke="#76684e" strokeOpacity=".45" strokeWidth="2"/>
  <g transform={'translate('+(620-135*hand)+' '+(620-181*hand)+') rotate('+(-12-21*hand)+')'}>
   <path d="M112 54L219 150 143 246 38 132Z" fill="#141e1e" stroke="#47534a" strokeWidth="2"/>
   <path d="M112 52L143 85 104 123 70 94Z" fill="#34413b"/>
   <path d="M78 93C48 72 34 64 17 54C3 46 -8 36 -5 29C-1 21 9 24 21 30L46 41 13 12C1 1 -4 -6 2 -10C8 -14 20 -6 32 4L62 28 43 1C36 -8 37 -14 43 -15C51 -16 57 -9 68 3L87 28 79 6C77 -2 82 -7 88 -4C94 -2 105 20 111 38C118 58 111 76 104 91Z" fill="url(#hand-light)" stroke="#c1ac87" strokeOpacity=".44" strokeWidth="1.3"/>
   <path d="M23 30L49 49M34 6L68 35M67 8L85 35" stroke="#554b3d" strokeOpacity=".34" fill="none"/>
  </g>
 </g>
 </>;
};
const Investigation:FC<{f:number;p:number;fade:number}>=({f,p,fade})=>{
 const {fps}=useVideoConfig(),t=f/fps;
 const walking=t<2.6;
 return <>
 {walking?<>
 <rect width="720" height="1280" fill="url(#human-hall)"/>
 <g transform={'translate('+(10-17*sample(t,[[0,0],[2.6,1]]))+' 0)'}>
  <path d="M0 0H720L590 188H130Z" fill="#323a31"/>
  <path d="M0 0L130 188V816L0 1110Z" fill="#1a2422"/>
  <path d="M720 0L590 188V816L720 1110Z" fill="#14201e"/>
  <rect x="130" y="188" width="460" height="628" fill="#303b32"/>
  <rect x="184" y="221" width="352" height="556" fill="url(#human-window)" opacity=".45"/>
  <path d="M130 816H590L720 1110H0Z" fill="#26332e"/>
  <path d="M130 816L0 1110M590 816L720 1110M360 816V1160" stroke="#15201d" strokeOpacity=".65" strokeWidth="2" fill="none"/>
  <Observer x={283} y={310} scale={1.14} frame={f} fullBody/>
 </g>
 </>:<DeskDetail t={t-2.6}/>}
 <SceneLight/>
 <Title label="LA INVESTIGACIÓN" lines={['Una historia','por esclarecer.']} fade={fade} note="Representación editorial"/>
 </>;
};
const Identity:FC<{f:number;p:number;fade:number}>=({f,p,fade})=>{
 const {fps}=useVideoConfig(),t=f/fps;
 const first=sample(t,[[0,0],[.12,0],[.86,1]]),second=sample(t,[[0,0],[.72,0],[1.46,1]]);
 return <>
 <defs>
  <linearGradient id="portrait-left" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#768278"/><stop offset=".54" stopColor="#3d5049"/><stop offset="1" stopColor="#1c2927"/></linearGradient>
  <linearGradient id="portrait-right" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#97896d"/><stop offset=".48" stopColor="#5b5947"/><stop offset="1" stopColor="#242f2b"/></linearGradient>
  <clipPath id="portrait-left-mask"><rect x="50" y="220" width="302" height={535*first}/></clipPath>
  <clipPath id="portrait-right-mask"><rect x="368" y="220" width="302" height={535*second}/></clipPath>
  <linearGradient id="portrait-foot" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0c1515" stopOpacity="0"/><stop offset="1" stopColor="#0c1515" stopOpacity=".94"/></linearGradient>
 </defs>
 <rect width="720" height="1280" fill="#111c1a"/>
 <text x="52" y="166" fill={gold} fontFamily={mono} fontSize="19" letterSpacing="1">IDENTIDAD · DATOS REPORTADOS</text>
 <path d="M52 184H668" stroke="#b49b74" strokeOpacity=".43"/>
 <g clipPath="url(#portrait-left-mask)">
  <rect x="50" y="220" width="302" height="535" fill="url(#portrait-left)"/>
  <circle cx="210" cy="440" r="176" fill="#d8ceb2" opacity=".09"/>
  <Actor kind="man" x={191-10*(1-first)} y={413} scale={1.65} frame={f} tilt={.6} edge={1} bust/>
  <rect x="50" y="220" width="302" height="535" fill="url(#human-grain)" opacity=".35"/>
  <rect x="50" y="589" width="302" height="166" fill="url(#portrait-foot)"/>
 </g>
 <g clipPath="url(#portrait-right-mask)">
  <rect x="368" y="220" width="302" height="535" fill="url(#portrait-right)"/>
  <circle cx="514" cy="460" r="177" fill="#e2c6a0" opacity=".09"/>
  <Actor kind="woman" x={525+10*(1-second)} y={435} scale={1.58} frame={f} mirror tilt={-.6} edge={1} bust/>
  <rect x="368" y="220" width="302" height="535" fill="url(#human-grain)" opacity=".35"/>
  <rect x="368" y="589" width="302" height="166" fill="url(#portrait-foot)"/>
 </g>
 <rect x="50" y="220" width="302" height="535" fill="none" stroke="#b8b198" strokeOpacity={first*.35}/>
 <rect x="368" y="220" width="302" height="535" fill="none" stroke="#b8b198" strokeOpacity={second*.35}/>
 <g opacity={first}>
  <path d="M52 792H348" stroke="#9d957d" strokeOpacity=".45"/>
  <text x="52" y="865" fontFamily={serif} fontSize="49" fontWeight="bold" fill={cream}>Jürgen</text>
  <text x="54" y="913" fontFamily={mono} fontSize="23" fill="#d2c2a4">70 años</text>
 </g>
 <g opacity={second}>
  <path d="M370 792H668" stroke="#9d957d" strokeOpacity=".45"/>
  <text x="370" y="865" fontFamily={serif} fontSize="49" fontWeight="bold" fill={cream}>Brigitte</text>
  <text x="372" y="913" fontFamily={mono} fontSize="23" fill="#d2c2a4">64 años</text>
 </g>
 <g opacity={fade}>
  <text x="360" y="997" textAnchor="middle" fontFamily={mono} fontSize="17" letterSpacing=".8" fill={gold}>DOS PERSONAS DE ORIGEN ALEMÁN</text>
  <text x="360" y="1041" textAnchor="middle" fontFamily={mono} fontSize="15" fill="#bdb5a2">La Jornada · 5 nov 2026</text>
 </g>
 <rect width="720" height="1280" fill="url(#human-vignette)" opacity=".35" pointerEvents="none"/>
 </>;
};
export const CharacterScenes:FC<{mode:CharacterMode;duration:number;guide?:boolean}>=({mode,duration,guide})=>{
 const f=useCurrentFrame(),p=clamp(f/Math.max(1,duration-1)),fade=ease((f-5)/20);
 const disclosure=mode==='identidad'?'PERSONAJES SIMBÓLICOS · NO SON RETRATOS REALES':mode==='vecinos'?'FIGURAS ILUSTRATIVAS · NO SON TESTIGOS REALES':'OBSERVADOR EDITORIAL · NO ES UNA RECONSTRUCCIÓN';
 return <AbsoluteFill style={{background:'#0b1213'}}>
  <svg viewBox="0 0 720 1280" width="100%" height="100%">
   <Defs/>
   {mode==='vecinos'?<Neighbors f={f} p={p} fade={fade}/>:mode==='umbral'?<Investigation f={f} p={p} fade={fade}/>:<Identity f={f} p={p} fade={fade}/>}
   <text x="360" y="1117" textAnchor="middle" fontFamily={mono} fontSize="15" fill="#d3c6ad">{disclosure}</text>
   {guide&&<text x="360" y="1224" textAnchor="middle" fontFamily={mono} fontSize="13" fill="#cdb58c">LOCUCIÓN GUÍA · NO PUBLICAR</text>}
  </svg>
 </AbsoluteFill>;
};
// Restrained over-the-shoulder framing. Only used in the opening wide shot;
// keep board and light visible and do not suggest a real investigator.
export const EditorialObserver:FC<{duration:number}>=({duration})=>{
 const f=useCurrentFrame(),p=ease(f/Math.max(1,duration-1));
 return <AbsoluteFill style={{pointerEvents:'none'}}>
  <svg viewBox="0 0 720 1280" width="100%" height="100%">
   <Defs/>
   <g opacity={1-ease((p-.28)/.33)} transform={'translate('+(-18-74*p)+' '+(8+12*p)+')'}>
    <Observer x={4} y={719} scale={1.32} frame={f}/>
   </g>
   <text x="52" y="1187" opacity={1-ease((p-.28)/.33)} fontFamily={mono} fontSize="12" fill="#bdb09a">OBSERVADOR EDITORIAL ILUSTRATIVO</text>
  </svg>
 </AbsoluteFill>;
};
