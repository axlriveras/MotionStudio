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
type ActorProps={kind:ActorKind;x:number;y:number;scale?:number;mirror?:boolean;frame:number;edge?:number;tilt?:number;role?:Role};
const Actor:FC<ActorProps>=({kind,x,y,scale=1,mirror=false,frame,edge=1,tilt=0,role='portrait'})=>{
 const {fps}=useVideoConfig(),t=frame/fps;
 const pose=bodyPose(t,role,kind==='woman'?1.3:0);
 const older=kind==='man'||kind==='woman',female=kind==='woman'||kind==='neighbor';
 const shirt=kind==='editor'?'url(#editor-coat)':female?'url(#woman-coat)':'url(#man-coat)';
 const profile=female?'M-52 9C-62 -25 -51 -61 -24 -70C5 -84 38 -66 47 -44L52 -23 62 -3 56 5 56 16 48 24 48 36 39 45 22 49 20 71 31 84 -35 86 -30 64 -39 49C-55 34 -57 24 -52 9Z':'M-49 7C-57 -23 -48 -52 -25 -64C1 -78 31 -69 43 -47L48 -31 50 -13 61 5 55 10 54 21 46 26 45 36 35 45 21 47 19 68 33 85 -33 83 -29 63 -40 46C-48 34 -50 19 -49 7Z';
 const hair=female?'M-51 19C-68 -2 -64 -39 -47 -59C-27 -82 8 -83 33 -66C46 -57 51 -43 50 -30C42 -40 35 -46 20 -48C8 -52 -1 -48 -10 -44L-20 -22 -31 9 -32 45 -25 65 -43 54C-59 45 -62 35 -51 19Z':'M-50 6C-60 -18 -52 -50 -28 -64C-5 -76 26 -71 42 -51L49 -29 38 -43 24 -44 13 -41 -5 -50 -23 -37 -32 -13 -35 7 -37 29 -49 16Z';
 const shoulder=female?'M-39 67C-59 83 -85 88 -107 102C-130 118 -137 151 -140 188L-147 307 -131 435 123 435 134 313 132 192C128 151 121 120 97 104L35 75 22 63 15 79 -19 79Z':'M-38 67C-65 80 -94 91 -118 110C-140 132 -146 161 -149 206L-158 319 -145 435 149 435 158 309 149 202C145 160 138 128 117 110L42 78 22 65 15 81 -19 81Z';
 return <g transform={'translate('+(x+pose.shift)+' '+(y-pose.breath)+') scale('+(mirror?-scale:scale)+' '+scale+') rotate('+(tilt+pose.lean)+' 0 160)'}>
  <path d={shoulder} fill="#080b0c" opacity=".72" transform="translate(9 10)" filter="url(#actor-shadow)"/>
  <path d={shoulder} fill={shirt} stroke="#a69270" strokeWidth="1.6" strokeOpacity={.21*edge} strokeLinejoin="round"/>
  <Arm side={-1} pose={pose} fill={shirt}/>
  <g transform={'translate(0 '+(-pose.breath*.3)+') rotate('+pose.head+' 0 66)'}>
  <path d={profile} fill={older?'url(#older-skin)':'url(#actor-skin)'} stroke="#c7ab80" strokeWidth="1.1" strokeOpacity={.27*edge}/>
  <path d={hair} fill={older?'url(#silver-hair)':'url(#dark-hair)'} stroke="#cfb897" strokeWidth="1.25" strokeOpacity={older?.35*edge:.13*edge}/>
  {older&&<g fill="none" stroke="#dbd0b8" strokeOpacity=".16" strokeLinecap="round">{Array.from({length:11},(_,i)=><path key={i} d={'M'+(-46+i*5)+' '+(-34-i*.9)+'Q'+(-34+i*5)+' '+(-63+i*.5)+' '+(-14+i*4)+' '+(-61+i*.35)} strokeWidth={.65+rnd(i+230)*.5}/>)}</g>}
  </g>
  {kind==='editor'&&<g><path d="M-39 67L-49 93 -10 119 0 89 12 118 43 88 23 67 17 82 -18 82Z" fill="#151b1d" stroke="#57605a" strokeOpacity=".33"/><path d="M0 119L-8 259 -6 435" stroke="#090d10" strokeWidth="2" opacity=".7" fill="none"/></g>}
  {female?<path d="M-35 79Q0 109 36 78M-90 122Q-65 147 -61 213M92 122Q65 147 64 212" fill="none" stroke="#999187" strokeWidth="1.6" opacity=".24"/>:<path d="M-39 79L0 117 36 79M-115 121L-90 173M113 123L92 173" stroke="#a99f86" strokeWidth="1.4" opacity=".21" fill="none"/>}
  <path d="M-136 188Q-106 227 -117 319M134 190Q108 235 118 319" stroke="#080c0d" strokeWidth="6" strokeLinecap="round" opacity=".24" fill="none"/>
  <Arm side={1} pose={pose} fill={shirt} active={role==='speaker'||role==='listener'} skin={older?'#8f836c':'#81745c'}/>
  <path d="M-107 113Q-129 129 -137 177M40 79L97 104" fill="none" stroke="#ccad7e" strokeWidth="2.1" strokeLinecap="round" opacity={.19*edge}/>
 </g>;
};
// Back view for a recurring editorial narrator. No uniform, weapon, badge, face or
// suggestion that this actor participated in the real investigation.
const Observer:FC<{x:number;y:number;scale:number;frame:number;fullBody?:boolean;file?:boolean}>=({x,y,scale,frame,fullBody=false,file=false})=>{
 const {fps}=useVideoConfig(),t=frame/fps,pose=bodyPose(t,'editor');
 const walk=walkingPose(t),travel=fullBody?walk.travel:0,bob=fullBody?walk.bob:0;
 const reveal=sample(t,[[0,0],[2.15,0],[2.65,1],[3.08,0],[6,0]]);
 return <g transform={'translate('+x+' '+y+') scale('+scale+')'}>
 {fullBody&&<WalkingLegs seconds={t} fill="url(#editor-coat)"/>}
 <g transform={'translate('+(travel+pose.shift)+' '+(-bob-pose.breath)+') rotate('+pose.lean+' 0 203)'}>
 <g transform={fullBody?'scale(.68 .57)':''}>
  <path d="M-24 31L-29 76Q-60 87 -102 108C-130 123 -154 153 -158 208L-183 419 178 419 158 208C154 153 130 123 102 108L30 76 25 31Z" fill="#111817" opacity=".75" filter="url(#actor-shadow)" transform="translate(8 9)"/>
  <path d="M-24 31L-29 76Q-60 87 -102 108C-130 123 -154 153 -158 208L-183 419 178 419 158 208C154 153 130 123 102 108L30 76 25 31Z" fill="url(#editor-coat)" stroke="#b39e77" strokeOpacity=".18" strokeWidth="1.8"/>
  <Arm side={-1} pose={pose} fill="url(#editor-coat)"/>
  <g transform={'rotate('+pose.head+' 0 58)'+(fullBody?' translate(0 58) scale(1.16 1.28) translate(0 -58)':'')}>
  <path d="M-50 2C-62 -28 -55 -58 -31 -73C-5 -90 29 -84 47 -63C61 -45 60 -16 52 6L47 29 29 52 18 60 -21 57 -42 31Z" fill="url(#actor-skin)" stroke="#c6b28a" strokeOpacity=".26" strokeWidth="1.4"/>
  <path d="M-50 7C-62 -20 -60 -54 -38 -72C-12 -91 26 -88 46 -68C58 -54 60 -34 57 -17L50 4 39 25 24 35 4 37 -20 34 -42 25Z" fill="url(#dark-hair)" stroke="#9b9177" strokeOpacity=".24" strokeWidth="1.3"/>
  </g>
  <path d="M-31 71Q0 94 33 72L51 91Q0 120 -51 91Z" fill="#202825" stroke="#7d826f" strokeOpacity=".24"/>
  <path d="M-100 110Q-128 131 -139 192M102 110Q127 131 139 192M-110 169L-124 310M110 169L124 310" fill="none" stroke="#98a49b" opacity=".22" strokeWidth="2"/>
  <path d="M0 105V414" fill="none" stroke="#0a1110" opacity=".6" strokeWidth="1.3"/>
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
 <text x="52" y="887" fontFamily={mono} fontSize="17" letterSpacing="1.4" fill={gold}>{label}</text>
 <path d="M52 905H110" stroke="#a9503d" strokeWidth="2.4" pathLength="1" strokeDasharray="1" strokeDashoffset={1-fade}/>
 {lines.map((s,i)=><text key={s} x="52" y={966+i*49} fontFamily={serif} fontSize="41" fontWeight="bold" fill={cream}>{s}</text>)}
 {note&&<text x="52" y="1097" fontFamily={mono} fontSize="15" fill="#c4b9a3">{note}</text>}
 {children}
</g>;
const Neighbors:FC<{f:number;p:number;fade:number}>=({f,p,fade})=><>
 <rect width="720" height="1280" fill="url(#human-room)"/>
 <g transform={'translate('+(-12+22*p)+' 0)'} filter="url(#human-background-blur)">
  <rect x="40" y="104" width="636" height="610" rx="2" fill="#242d28"/>
  <rect x="73" y="131" width="570" height="553" fill="url(#human-window)"/>
  <rect x="88" y="146" width="541" height="521" fill="#62736a" opacity=".28"/>
  {[0,1,2,3,4].map(i=><rect key={i} x={76+i*137} y="130" width="11" height="558" fill="#39453d"/>)}
  {[0,1,2,3,4,5].map(i=><rect key={i} x="75" y={130+i*95} width="570" height="9" fill="#48574c"/>)}
  <path d="M0 690H720V752H0Z" fill="#343d36"/>
 </g>
 <g transform={'translate('+(5-11*p)+' 0) scale('+(1+.025*p)+')'}>
  <Actor kind="neighbor" x={161} y={415} scale={1.36} frame={f} edge={.82} tilt={1.4} role="speaker"/>
  <Actor kind="neighbor-man" x={548} y={461} scale={1.36} mirror frame={f} edge={.64} tilt={-2} role="listener"/>
 </g>
 <SceneLight/>
 <Title label="ALERTA VECINAL" lines={['Un olor llamó','la atención.']} fade={fade} note="Reporte del 4 de noviembre"/>
</>;
const Investigation:FC<{f:number;p:number;fade:number}>=({f,p,fade})=><>
 <rect width="720" height="1280" fill="url(#human-hall)"/>
 <g transform={'translate('+(13-24*p)+' '+(5-5*p)+')'}>
  <path d="M0 0H720L568 231H151Z" fill="#2c332b"/>
  <path d="M0 0L151 231V822L0 1110Z" fill="#1b2423"/>
  <path d="M720 0L568 231V822L720 1110Z" fill="#141e1e"/>
  <rect x="151" y="231" width="417" height="591" fill="#29362e"/>
  <rect x="210" y="270" width="299" height="518" fill="url(#human-window)" opacity=".40"/>
  <rect x="231" y="292" width="257" height="480" fill="#b0a78c" opacity=".21"/>
  <path d="M151 822H568L720 1110H0Z" fill="#26322e"/>
  <path d="M152 822L0 1110M568 822L720 1110M359 822V1160" stroke="#101c1b" strokeOpacity=".6" strokeWidth="2" fill="none"/>
  <path d="M210 270H509V788" stroke="#bbab86" strokeOpacity=".23" strokeWidth="2" fill="none"/>
  <Observer x={267} y={370} scale={1.05} frame={f} fullBody file/>
 </g>
 <SceneLight/>
 <Title label="LA INVESTIGACIÓN" lines={['Una historia','por esclarecer.']} fade={fade} note="Representación editorial"/>
</>;
const Identity:FC<{f:number;p:number;fade:number}>=({f,p,fade})=><>
 <rect width="720" height="1280" fill="url(#human-room)"/>
 <g filter="url(#human-background-blur)">
  <rect x="82" y="110" width="556" height="655" rx="3" fill="#1e2a27"/>
  <rect x="105" y="131" width="510" height="608" fill="url(#human-window)" opacity=".72"/>
  <path d="M360 130V739M105 430H615" stroke="#35433c" strokeWidth="12"/>
  <path d="M0 754H720V844H0Z" fill="#28342d"/>
 </g>
 <g transform={'translate('+(5-10*p)+' '+(8-16*p)+')'}>
  <g opacity={ease((f-4)/21)} transform={'translate('+(-20*(1-ease((f-4)/21)))+' 0)'}><Actor kind="man" x={194} y={405} scale={1.49} frame={f} tilt={.8} edge={.83}/></g>
  <g opacity={ease((f-29)/21)} transform={'translate('+(20*(1-ease((f-29)/21)))+' 0)'}><Actor kind="woman" x={522} y={447} scale={1.46} frame={f} mirror tilt={-.6} edge={.92}/></g>
 </g>
 <SceneLight/>
 <g opacity={fade}>
  <text x="360" y="853" textAnchor="middle" fontFamily={mono} fontSize="17" letterSpacing="1.2" fill={gold}>DOS PERSONAS DE ORIGEN ALEMÁN</text>
  <path d="M360 904V1048" stroke="#b4a185" strokeOpacity=".4"/>
  <g opacity={ease((f-14)/20)} transform={'translate(0 '+(9*(1-ease((f-14)/20)))+')'}><text x="181" y="960" textAnchor="middle" fontFamily={serif} fontSize="49" fontWeight="bold" fill={cream}>Jürgen</text>
  <text x="181" y="1007" textAnchor="middle" fontFamily={mono} fontSize="23" fill="#c4b69b">70 años</text></g>
  <g opacity={ease((f-39)/20)} transform={'translate(0 '+(9*(1-ease((f-39)/20)))+')'}><text x="539" y="960" textAnchor="middle" fontFamily={serif} fontSize="49" fontWeight="bold" fill={cream}>Brigitte</text>
  <text x="539" y="1007" textAnchor="middle" fontFamily={mono} fontSize="23" fill="#c4b69b">64 años</text></g>
  <text x="360" y="1103" textAnchor="middle" fontFamily={mono} fontSize="15" fill="#bdb5a2">Nombres y edades reportados</text>
 </g>
</>;
export const CharacterScenes:FC<{mode:CharacterMode;duration:number;guide?:boolean}>=({mode,duration,guide})=>{
 const f=useCurrentFrame(),p=clamp(f/Math.max(1,duration-1)),fade=ease((f-5)/20);
 const disclosure=mode==='identidad'?'PERSONAJES SIMBÓLICOS · NO SON RETRATOS REALES':mode==='vecinos'?'FIGURAS ILUSTRATIVAS · NO SON TESTIGOS REALES':'OBSERVADOR EDITORIAL · NO ES UNA RECONSTRUCCIÓN';
 return <AbsoluteFill style={{background:'#0b1213'}}>
  <svg viewBox="0 0 720 1280" width="100%" height="100%">
   <Defs/>
   {mode==='vecinos'?<Neighbors f={f} p={p} fade={fade}/>:mode==='umbral'?<Investigation f={f} p={p} fade={fade}/>:<Identity f={f} p={p} fade={fade}/>}
   <text x="360" y="1168" textAnchor="middle" fontFamily={mono} fontSize="15" fill="#d3c6ad">{disclosure}</text>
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
