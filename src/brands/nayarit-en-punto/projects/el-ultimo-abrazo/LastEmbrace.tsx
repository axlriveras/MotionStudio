import type {FC} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {NEP_LOGO_PATH,NEP_LOGO_RATIO} from '../../identity/BrandLogo';
import {InvestigationBoard} from './InvestigationBoard';
import {BoardThree} from './BoardThree';
import {AtmosphereInsert,type AtmosphereMode} from './AtmosphereInsert';
import {CharacterScenes,EditorialObserver,type CharacterMode} from './CharacterScenes';
import {GraphicNovelScenes,GraphicObserver} from './GraphicNovelScenes';
import {CinematicWorld,type WorldMode} from './CinematicWorld';
import {ClosingWorld,type ClosingMode} from './ClosingWorld';
import {CaseMontage, type MontageMode} from './CaseMontage';
import plan from './plan.json';

const P={bg:'#101415', ink:'#171a1b', paper:'#f4f0e7', ivory:'#eae3d5', red:'#bc382e', gold:'#d8b05d', muted:'#9da4a1'};
const W=720,H=1280;
// Project-specific monochrome treatment authorized for dark backgrounds; preserve original alpha and proportions.
const CleanLogo:FC<{x:number;y:number;width:number}>=({x,y,width})=><foreignObject x={x} y={y} width={width} height={width/NEP_LOGO_RATIO}><Img src={staticFile(NEP_LOGO_PATH)} alt="Nayarit en Punto" style={{width:'100%',height:'100%',objectFit:'contain',display:'block',filter:'brightness(0) invert(1)'}}/></foreignObject>;
type Shot=(typeof plan.shots)[number];
export const DURATION=plan.durationFrames;
export const FPS=plan.fps;
export type LastEmbraceProps={narrationSrc?:string;ambienceSrc?:string;guide?:boolean;cinematicPlates?:boolean;board3d?:boolean;characters?:boolean;graphicNovel?:boolean;cinematic3d?:boolean};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>1-Math.pow(1-clamp(x),3);
const font='Arial, DejaVu Sans, sans-serif';
const mono='DejaVu Sans Mono, monospace';
const seed=(n:number)=>((Math.sin(n*127.1+311.7)*43758.5453)%1+1)%1;
const wrap=(s:string,max:number)=>s.split(' ').reduce<string[]>((a,w)=>{
  if(!a.length||a[a.length-1].length+w.length+1>max)a.push(w);else a[a.length-1]+=' '+w;
  return a;
},[]);
const Text:FC<{x:number;y:number;size?:number;fill?:string;weight?:number;anchor?:'start'|'middle'|'end';children:string;spacing?:number;family?:string}>=({x,y,size=24,fill=P.ivory,weight=400,anchor='start',children,spacing=0,family=font})=>
  <text x={x} y={y} fill={fill} fontFamily={family} fontSize={size} fontWeight={weight} textAnchor={anchor} letterSpacing={spacing}>{children}</text>;
const Lines:FC<{text:string;y:number;size:number;max:number;fill?:string;x?:number;anchor?:'start'|'middle';leading?:number}>=({text,y,size,max,fill=P.ivory,x=52,anchor='start',leading=1.08})=>
  <g>{wrap(text,max).map((l,i)=><Text key={i} x={x} y={y+i*size*leading} size={size} fill={fill} weight={800} anchor={anchor}>{l}</Text>)}</g>;
const Corners:FC<{x:number;y:number;w:number;h:number}>=({x,y,w,h})=><path d={['M',x,y+18,'V',y,'H',x+18,'M',x+w-18,y,'H',x+w,'V',y+18,'M',x,y+h-18,'V',y+h,'H',x+18,'M',x+w-18,y+h,'H',x+w,'V',y+h-18].join(' ')} fill="none" stroke={P.gold} strokeWidth={1.5} opacity={.65}/>;
const Architecture:FC<{p:number;interior?:boolean;reverse?:boolean}>=({p,interior=false,reverse=false})=>{
 const z=1+(reverse?1-p:p)*.10;
 return <g transform={'translate(360 565) scale('+z+') translate(-360 -565)'}>
  {interior?<g>
   <path d="M0 130L265 420 265 820 0 1170Z" fill="#242d2b"/>
   <path d="M720 130L455 420 455 820 720 1170Z" fill="#151e20"/>
   <path d="M0 130L720 130 455 420 265 420Z" fill="#293431"/>
   <path d="M0 1170L265 820 455 820 720 1170Z" fill="#222b29"/>
   <rect x="265" y="420" width="190" height="400" fill="#080e10" stroke="#62716a" strokeWidth="3"/>
   <rect x="285" y="439" width="150" height="362" fill="url(#door)"/>
   <path d="M285 439L405 467 405 795 285 801Z" fill="#121b1b"/>
   <path d="M405 467V795" stroke="#a99a69" opacity=".7"/>
   <path d="M405 795L525 994 335 994Z" fill="#c5b67a" opacity=".09"/>
   {[0,1,2,3].map(i=><path key={i} d={'M'+(80+i*65)+' 1170 L'+(290+i*32)+' 820'} stroke="#718075" opacity=".12"/>)}
  </g>:<g>
   <path d="M0 690L720 650V1040H0Z" fill="#121c1c"/>
   <path d="M0 675L235 560 720 640V825L0 825Z" fill="#303934"/>
   <path d="M125 435L549 400 650 470 650 805 125 805Z" fill="#252e2d"/>
   <path d="M125 435L549 400 650 470 230 490Z" fill="#4b5149"/>
   <path d="M549 400L650 470V805H549Z" fill="#161e20"/>
   <rect x="175" y="520" width="166" height="153" fill="#0b1013" stroke="#5d6761" strokeWidth="5"/>
   <path d="M258 520V673M175 596H341" stroke="#4b5954" strokeWidth="3"/>
   <rect x="387" y="506" width="116" height="299" fill="#0a1113" stroke="#515c55" strokeWidth="4"/>
   <path d="M488 650H495" stroke="#b5a77b" strokeWidth="3"/>
   <path d="M0 805L720 805 720 930 0 1000Z" fill="#242d2b"/>
   <path d="M0 909L720 862" stroke="#506058" opacity=".6" strokeWidth="2"/>
   <path d="M50 800V480M37 800H63" stroke="#6f7564" strokeWidth="5"/>
   <path d="M50 480Q78 480 89 499" stroke="#868b77" strokeWidth="4" fill="none"/>
   <ellipse cx="95" cy="505" rx="24" ry="9" fill="#a8a384" opacity=".65"/>
   <path d="M95 510L230 804H0Z" fill="url(#beam)" opacity=".48"/>
  </g>}
 </g>;
};
const Paper:FC<{x:number;y:number;w:number;h:number;angle?:number;label:string;value:string;detail?:string}>=({x,y,w,h,angle=0,label,value,detail})=><g transform={'translate('+x+' '+y+') rotate('+angle+' '+w/2+' '+h/2+')'}>
  <rect x="10" y="14" width={w} height={h} rx="3" fill="#000" opacity=".45"/>
  <rect width={w} height={h} rx="3" fill={P.paper}/>
  <rect x="0" y="0" width={w} height="8" fill={P.red}/>
  <Text x={24} y={44} size={15} fill="#5b625c" weight={700} family={mono}>{label}</Text>
  <Lines text={value} x={24} y={105} size={Math.min(48,w/6.8)} max={Math.max(7,Math.floor(w/25))} fill={P.ink}/>
  {detail&&<Text x={24} y={h-24} size={15} fill="#505653">{detail}</Text>}
  <circle cx={w-25} cy="28" r="4" fill={P.red}/>
 </g>;
const Visual:FC<{shot:Shot;p:number}>=({shot,p})=>{
 const e=ease(p),enter=ease(p*4);
 switch(shot.id){
 case 'gancho':return <><Architecture p={p}/><Corners x={45} y={367} w={630} h={492}/><Text x={52} y={881} size={15} fill={P.muted} family={mono}>RECREACIÓN GRÁFICA · NO ES LA VIVIENDA REAL</Text></>;
 case 'ausencia':return <g transform="translate(54 340)">
   <Text x={0} y={0} size={19} fill={P.gold} family={mono}>AUSENCIA REFERIDA POR VECINOS</Text>
   <Text x={0} y={225} size={205} weight={800}>12</Text>
   {Array.from({length:12},(_,i)=><g key={i} opacity={.18+.82*ease((p*16-i)/2)}><rect x={(i%6)*101} y={280+Math.floor(i/6)*101} width={82} height={82} rx="3" fill="#2b3734" stroke={P.muted}/><Text x={(i%6)*101+41} y={332+Math.floor(i/6)*101} size={26} anchor="middle" fill={P.ivory}>{String(i+1).padStart(2,'0')}</Text></g>)}
   <path d="M0 500H610" stroke={P.gold} opacity=".6"/>
   <Text x={0} y={540} size={19} fill={P.muted}>Sin avistamientos reportados</Text></g>;
 case 'fecha':return <g transform={'translate('+((1-e)*42)+' 0)'}>
   <Paper x={70} y={338} w={574} h={400} angle={-3} label="CRONOLOGÍA EDITORIAL / 01" value="04 NOV 2026" detail="Lomas del Encanto · Tepic"/>
   <path d="M95 799H625" stroke={P.gold} strokeWidth="2"/>
   <circle cx="360" cy="799" r={8+4*Math.sin(p*4)} fill={P.red}/>
   <Text x={360} y={851} size={20} anchor="middle" fill={P.muted}>Reporte de vecinos</Text></g>;
 case 'vecinos':return <g transform={'translate('+((1-e)*-30)+' 0)'}>
   <rect x="94" y="342" width="530" height="493" rx="2" fill="#11191a" stroke="#56645d" strokeWidth="6"/>
   <rect x="113" y="360" width="492" height="456" fill="url(#windowLight)"/>
   {[0,1,2,3,4,5,6].map(i=><g key={i} transform={'translate(0 '+(i*64)+')'}><path d="M113 365H605L589 390H130Z" fill="#212d2c"/><path d="M113 365H605" stroke="#69766b" opacity=".5"/></g>)}
   <path d="M360 358V817" stroke="#122020" strokeWidth="10"/>
   <Corners x={77} y={325} w={564} h={527}/>
   <Text x={52} y={891} size={15} fill={P.muted} family={mono}>ILUSTRACIÓN · NO ES EL INMUEBLE REAL</Text></g>;
 case 'cierre-umbral':return <g>
   <rect x="164" y="307" width="392" height="546" fill="#202b28" stroke="#5b6b60" strokeWidth="4"/>
   <rect x="187" y="326" width="346" height="507" fill="#070d10"/>
   <path d={'M187 326 L'+(465-e*134)+' '+(370+e*42)+' L'+(465-e*134)+' '+(798-e*28)+' L187 833 Z'} fill="#34423c" stroke="#52675b" strokeWidth="3"/>
   <path d={'M'+(465-e*134)+' '+(370+e*42)+'V'+(798-e*28)} stroke={P.gold} strokeOpacity=".45"/>
   <Text x={52} y={891} size={15} fill={P.muted} family={mono}>UMBRAL ILUSTRATIVO</Text></g>;
 case 'cierre-pregunta':return <g>
   <path d="M80 360H640M80 846H640" stroke="#778a7e" opacity=".45"/>
   <g opacity={.45+.55*enter}><Text x={360} y={681} size={260} weight={800} anchor="middle" fill="#5a6b60">?</Text></g>
   <Text x={360} y={805} size={17} anchor="middle" fill={P.muted}>Corte editorial · 7 de diciembre de 2026</Text></g>;
 case 'umbral':case 'pregunta':case 'silencio':return <><Architecture p={p} interior reverse={shot.id!=='umbral'}/><Corners x={194} y={375} w={332} h={478}/><Text x={52} y={891} size={15} fill={P.muted} family={mono}>RECREACIÓN GRÁFICA · ESPACIO ILUSTRATIVO</Text></>;
 case 'identidad':return <g>
   <Paper x={66+(1-enter)*-38} y={325} w={560} h={220} angle={-3} label="VÍCTIMA / 01" value="Jürgen · 70 años" detail="Origen alemán"/>
   <Paper x={94+(1-enter)*38} y={575} w={560} h={220} angle={3} label="VÍCTIMA / 02" value="Brigitte · 64 años" detail="Origen alemán"/>
   <Text x={52} y={870} size={16} fill={P.muted}>Datos publicados · Sin retratos recreados</Text></g>;
 case 'abrazo':return <g>
   <circle cx={292-20*(1-enter)} cy="600" r="164" fill="#4a5752" fillOpacity=".42" stroke="#9aa99e" strokeWidth="2"/>
   <circle cx={428+20*(1-enter)} cy="600" r="164" fill="#79715e" fillOpacity=".30" stroke={P.gold} strokeWidth="2"/>
   <path d="M360 390V810" stroke="#8a9690" strokeDasharray="3 12" opacity=".5"/>
   <Text x={360} y={846} size={17} anchor="middle" fill={P.muted}>Representación simbólica del hallazgo</Text></g>;
 case 'indicios':return <g>{['Documentos en la vivienda','Sin saqueo reportado','Sin ingreso forzado'].map((s,i)=><g key={s} opacity={ease(p*6-i*.7)}>
   <rect x={54} y={330+i*153} width="612" height="122" rx="3" fill="#27312e" stroke="#66766b"/>
   <circle cx="91" cy={391+i*153} r="12" fill="none" stroke={P.gold} strokeWidth="2"/>
   <Text x={120} y={400+i*153} size={27} weight={700}>{s}</Text></g>)}
   <Text x={54} y={852} size={18} fill={P.muted}>Información atribuida a la Fiscalía</Text></g>;
 case 'fiscalia':case 'consulado':return <g>
   <Paper x={76} y={322} w={570} h={425} angle={2} label="FICHA EDITORIAL · NO OFICIAL" value={shot.id==='fiscalia'?'Fiscalía de Nayarit':'Sin reclamación de cuerpos'} detail={shot.id==='fiscalia'?'Declaraciones · 9 y 10 de noviembre':'Situación informada el 10 de noviembre'}/>
   <path d="M104 785H616" stroke={P.gold} strokeWidth="2"/>
   <Text x={104} y={830} size={18} fill={P.muted}>{shot.id==='fiscalia'?'Peritaje especializado solicitado':'Representación consular notificada'}</Text></g>;
 case 'causa':return <g>{Array.from({length:7},(_,i)=><circle key={i} cx="360" cy="592" r={65+i*31+p*18} fill="none" stroke={i===2?P.gold:'#667b70'} strokeWidth={i===2?2:1} opacity={.2+.3*(1-i/7)}/>)}<circle cx="360" cy="592" r="64" fill="#26312d" stroke={P.gold}/><Text x={360} y={607} size={43} weight={800} anchor="middle">i</Text><Text x={360} y={858} size={18} fill={P.muted} anchor="middle">Causa informada · no se representa el mecanismo</Text></g>;
 case 'incognita':case 'lineas':return <g>
   <rect x="115" y="337" width="490" height="118" rx="4" fill={P.paper}/>
   <Text x={360} y={385} anchor="middle" size={18} fill="#5e655f" family={mono}>{shot.id==='lineas'?'INVESTIGACIÓN':'CAUSA INFORMADA'}</Text>
   <Text x={360} y={428} anchor="middle" size={31} weight={800} fill={P.ink}>{shot.id==='lineas'?'Circunstancias':'Intoxicación'}</Text>
   <path d="M360 455V535H190V590M360 535H530V590" fill="none" stroke={P.gold} strokeWidth="2" strokeDasharray="560" strokeDashoffset={560*(1-e)}/>
   {['Suicidio','Homicidio'].map((v,i)=><g key={v} opacity={enter}><rect x={55+i*340} y="590" width="270" height="140" rx="3" fill="#293430" stroke="#85948a"/><Text x={190+i*340} y={670} size={34} weight={700} anchor="middle">{v}</Text></g>)}
   <Text x={360} y={805} size={17} fill={P.muted} anchor="middle">Líneas reportadas · sin establecer responsabilidad</Text></g>;
 case 'estado':return <g>
   <rect x="65" y="350" width="590" height="408" fill="#26302c" stroke="#7a8980" strokeWidth="2"/>
   <Corners x={65} y={350} w={590} h={408}/>
   <Text x={96} y={407} size={19} fill={P.gold} family={mono}>CORTE EDITORIAL / 07 DIC 2026</Text>
   <Lines x={96} y={497} text="Sin respuesta definitiva localizada" max={19} size={53}/>
   <path d="M96 653H620" stroke="#84938b" opacity=".5"/>
   <Text x={96} y={700} size={18} fill={P.muted}>No equivale a una resolución oficial.</Text></g>;
 case 'recap':return <g>{['Dos personas','Una vivienda','Doce días de ausencia','Intoxicación'].map((t,i)=><g key={t} opacity={ease(p*5-i*.65)}><Text x={54} y={366+i*120} size={17} fill={P.gold} family={mono}>{'0'+(i+1)}</Text><Text x={110} y={373+i*120} size={37} weight={800}>{t}</Text><path d={'M54 '+(401+i*120)+'H666'} stroke="#728078" opacity=".4"/></g>)}</g>;
 default:return <g><path d="M360 300V800" stroke="#858e85" opacity=".5" strokeDasharray="3 10"/><circle cx="360" cy="544" r="140" fill="none" stroke="#839087" opacity=".35"/><circle cx="360" cy="544" r="156" fill="none" stroke={P.gold} opacity=".25"/><CleanLogo x={221} y={461} width={278}/></g>;
 }
};
const plates:Record<string,string>={vecinos:'ventana',umbral:'pasillo',silencio:'silencio','cierre-umbral':'umbral'};
const Scene:FC<{shot:Shot;index:number;guide?:boolean;cinematicPlates?:boolean}>=({shot,index,guide,cinematicPlates})=>{
 const f=useCurrentFrame(),len=shot.end-shot.from,p=clamp(f/Math.max(1,len-1));
 const rise=interpolate(f,[0,16],[20,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const alpha=shot.id==='gancho'?1:interpolate(f,[0,10],[.18,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const isFirst=shot.id==='gancho',isLast=shot.id==='cierre';
 const plate=cinematicPlates?plates[shot.id]:undefined;
 const scale=shot.id==='silencio'?1.15-.10*p:shot.id==='vecinos'?1.08+.07*p:1.025+.095*ease(p);
 const offset=shot.id==='vecinos'?(-14+28*p):shot.id==='silencio'?(12-24*p):0;
 const size=shot.title.length>25?40:shot.title.length>17?46:56;
 const headlineMax=Math.floor(600/(size*.68));
 const minimal=Boolean(plate);
 return <AbsoluteFill style={{background:P.bg}}>
 {plate&&<Img src={staticFile('brands/nayarit-en-punto/projects/el-ultimo-abrazo/generated-preview/plates/'+plate+'.png')} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',transform:'translateX('+offset+'px) scale('+scale+')',filter:'contrast(1.08) saturate(.76)'}}/>}
 <svg viewBox="0 0 720 1280" width="100%" height="100%" aria-label={shot.title} style={{position:'absolute',inset:0}}>
  <defs>
   <radialGradient id="light"><stop stopColor="#34433c"/><stop offset=".68" stopColor="#171f20"/><stop offset="1" stopColor="#0b1114"/></radialGradient>
   <linearGradient id="door" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#253330"/><stop offset="1" stopColor="#070e11"/></linearGradient>
   <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b4ac76"/><stop offset="1" stopColor="#b4ac76" stopOpacity="0"/></linearGradient>
   <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0a1012" stopOpacity=".9"/><stop offset=".30" stopColor="#0a1012" stopOpacity="0"/><stop offset=".68" stopColor="#0a1012" stopOpacity="0"/><stop offset="1" stopColor="#0a1012" stopOpacity=".96"/></linearGradient>
   <radialGradient id="windowLight" cx=".68" cy=".3" r=".85"><stop stopColor="#a09570"/><stop offset=".42" stopColor="#586557"/><stop offset="1" stopColor="#10191b"/></radialGradient>
   <radialGradient id="vignette"><stop offset=".45" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".72"/></radialGradient>
   <pattern id="grain" width="113" height="107" patternUnits="userSpaceOnUse">{Array.from({length:85},(_,i)=><rect key={i} x={seed(i+900)*113} y={seed(i+1200)*107} width={.5+seed(i+2200)*1.1} height={.5+seed(i+3000)*1.2} fill={i%3===0?'#dfdfd2':'#06090a'} opacity={.08+seed(i+1900)*.17}/>)}</pattern>
   <pattern id="grid" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M42 0H0V42" stroke="#87948c" strokeWidth=".5" opacity=".17" fill="none"/></pattern>
  </defs>
  {!plate&&<><rect width={W} height={H} fill="url(#light)"/><rect width={W} height={H} fill="url(#grid)"/></>}
  {!plate&&<g opacity={alpha}><Visual shot={shot} p={p}/></g>}
  <rect width={W} height={H} fill="url(#vignette)" opacity=".7" pointerEvents="none"/><rect width={W} height={H} fill="url(#shade)" pointerEvents="none"/><rect width={W} height={H} fill="url(#grain)" opacity=".55" pointerEvents="none"/>
  <g opacity=".12" pointerEvents="none">{Array.from({length:95},(_,i)=><circle key={i} cx={seed(i+1)*W} cy={(seed(i+115)*H+f*(.12+seed(i+88)*.17))%H} r={.35+seed(i+220)*1.5} fill="#d4d4b9"/>)}</g>
  {plate&&<Text x={52} y={702} size={14} fill={P.ivory} family={mono}>ILUSTRACIÓN 3D · NO ES EL INMUEBLE REAL</Text>}
  <g transform={'translate(0 '+rise+')'} opacity={alpha}>
   {!minimal&&<><Text x={52} y={124} size={16} fill={P.gold} spacing={2} family={mono}>EXPEDIENTE 001</Text><path d="M52 145H668" stroke={P.gold} strokeOpacity=".45"/></>}
   <Lines text={shot.title} y={minimal?789:isFirst?228:220} size={size} max={headlineMax}/>
   <g transform="translate(52 933)">
    <rect width="54" height="4" fill={P.red}/>
    {wrap(shot.subtitle,33).map((line,i)=><Text key={i} x={0} y={55+i*42} size={34} weight={700}>{line}</Text>)}
   </g>
   {shot.source&&<Text x={52} y={1080} size={16} fill={P.muted}>{shot.source}</Text>}
  </g>
  {!minimal&&<><path d="M52 1130H668" stroke="#b8c1b4" opacity=".22"/><rect x="52" y="1130" width={616*(shot.from+f)/DURATION} height="3" fill={P.red}/></>}
  {!isLast&&!minimal&&<Text x={52} y={1180} size={15} fill={P.muted} family={mono}>EXPEDIENTE 001</Text>}
  {guide&&<Text x={360} y={1225} size={14} anchor="middle" fill={P.gold} family={mono}>LOCUCIÓN GUÍA · NO PUBLICAR</Text>}
  <Text x={668} y={1180} size={15} fill={P.muted} family={mono} anchor="end">TEPIC · 04.11.2026</Text>
 </svg>
 </AbsoluteFill>;
};
export const LastEmbrace:FC<LastEmbraceProps>=({narrationSrc,ambienceSrc,guide,cinematicPlates,board3d=false,characters=false,graphicNovel=true,cinematic3d=false})=><AbsoluteFill style={{background:P.bg}}>
 {board3d?<>
  <Sequence from={0} durationInFrames={120} name="Plano general - acercamiento al tablero"><BoardThree mode="opening" duration={120} guide={guide}/>{characters&&!cinematic3d&&(graphicNovel?<GraphicObserver duration={120}/>:<EditorialObserver duration={120}/>)}</Sequence>
  <Sequence from={120} durationInFrames={120} name="Detalle - hallazgo"><BoardThree mode="finding" duration={120} guide={guide}/></Sequence>
  <Sequence from={240} durationInFrames={120} name="Detalle - indicios"><BoardThree mode="indicios" duration={120} guide={guide}/></Sequence>
  <Sequence from={360} durationInFrames={180} name="Ausencia - pausa editorial"><CaseMontage mode="ausencia" duration={180} guide={guide}/></Sequence>
 </>:<Sequence from={0} durationInFrames={540} name="Apertura 2.5D"><InvestigationBoard mode="opening" duration={540} guide={guide} plates={cinematicPlates}/></Sequence>}
 {plan.shots.map((shot,index)=>{
  if(shot.from<540)return null;
  const boardMode=shot.id==='recap'||(!board3d&&shot.id==='indicios')?shot.id:undefined;
  const montageModes:readonly string[]=['fecha','identidad','abrazo','indicios','pregunta','fiscalia','causa','incognita','lineas','consulado','estado','cierre-pregunta','cierre'];
  const montage=montageModes.includes(shot.id)?shot.id as MontageMode:undefined;
  const characterModes:readonly string[]=['vecinos','umbral','identidad'];
  const character=characters&&!cinematic3d&&characterModes.includes(shot.id)?shot.id as CharacterMode:undefined;
  const worldModes:readonly string[]=['vecinos','umbral','identidad','indicios','fiscalia'];
  const world=cinematic3d&&worldModes.includes(shot.id)?shot.id as WorldMode:undefined;
  const closingModes:readonly string[]=['incognita','lineas','silencio','consulado','estado','cierre-umbral','cierre-pregunta'];
  const closingWorld=cinematic3d&&closingModes.includes(shot.id)?shot.id as ClosingMode:undefined;
  const atmosphereModes:readonly string[]=['vecinos','umbral','silencio','cierre-umbral'];
  const atmosphere=board3d&&atmosphereModes.includes(shot.id)&&(cinematicPlates||shot.id==='cierre-umbral')?shot.id as AtmosphereMode:undefined;
  return <Sequence key={shot.id} from={shot.from} durationInFrames={shot.end-shot.from} name={shot.id}>
   {closingWorld?<ClosingWorld mode={closingWorld} guide={guide}/>:world?<CinematicWorld mode={world} duration={shot.end-shot.from} guide={guide}/>:character?(graphicNovel?<GraphicNovelScenes mode={character} duration={shot.end-shot.from} guide={guide}/>:<CharacterScenes mode={character} duration={shot.end-shot.from} guide={guide}/>):boardMode?(board3d?<BoardThree mode={boardMode} duration={shot.end-shot.from} guide={guide}/>:<InvestigationBoard mode={boardMode} duration={shot.end-shot.from} guide={guide} plates={cinematicPlates}/>):montage?<CaseMontage mode={montage} duration={shot.end-shot.from} guide={guide}/> :atmosphere?<AtmosphereInsert mode={atmosphere} duration={shot.end-shot.from} guide={guide}/>:<Scene shot={shot} index={index} guide={guide} cinematicPlates={cinematicPlates}/>}
  </Sequence>;
 })}
 {ambienceSrc?<Audio src={staticFile(ambienceSrc)} volume={.8}/>:null}
 {narrationSrc?<Audio src={staticFile(narrationSrc)} volume={1}/>:null}
</AbsoluteFill>;
