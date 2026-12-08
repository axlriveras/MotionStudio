import type {FC} from 'react';
import {useEffect,useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import * as T from 'three';
import {ThreeStage} from '../../../../shared/cinematic/three';
import {CinematicGrade} from '../../../../shared/cinematic/motion';
import {Camera,Box,Rod,WorldLight,Dust,Envelope,Paper,DoorTrim,WarmPane,useMats,tween,vMix,type V,type Pose} from './CinematicWorld';

export type ClosingMode='incognita'|'lineas'|'silencio'|'consulado'|'estado'|'cierre-umbral'|'cierre-pregunta';
const paper='#e5d8bd',ink='#272d29',rust='#a43f32';
const smooth=(x:number)=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v);};
const rng=(seed:number)=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
type CardData={kicker:string;headline:string[];detail:string[];footer:string;accent?:boolean};
function cardTexture(d:CardData){
 const c=document.createElement('canvas');c.width=720;c.height=960;const g=c.getContext('2d')!,r=rng(916+d.kicker.length);
 g.fillStyle=paper;g.fillRect(0,0,720,960);
 for(let i=0;i<15000;i++){g.fillStyle=i%3?'rgba(67,52,36,.048)':'rgba(255,255,255,.17)';g.fillRect(r()*720,r()*960,.7+r()*1.7,.7+r()*1.3);}
 g.fillStyle='#645d50';g.font='bold 22px monospace';g.fillText('EXP. 001 / ARCHIVO EDITORIAL',48,62);g.fillStyle='#8f826a';g.fillRect(48,85,624,2);
 g.fillStyle=rust;g.font='bold 27px monospace';g.fillText(d.kicker,48,152,624);
 g.fillStyle=ink;d.headline.forEach((s,i)=>{g.font='bold 69px Georgia';g.fillText(s,46,255+i*78,625);});
 const y=Math.max(440,270+d.headline.length*78);
 g.fillStyle=d.accent?rust:'#8f826a';g.fillRect(48,y-30,624,3);
 g.fillStyle=ink;g.font='32px Arial';d.detail.forEach((s,i)=>g.fillText(s,48,y+45+i*43,624));
 g.fillStyle='#82745e';g.fillRect(48,838,624,2);g.fillStyle='#625849';g.font='22px monospace';g.fillText(d.footer,48,879,624);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return tx;
}
const UprightCard:FC<{at:V;w?:number;h?:number;angle?:number;texture:T.Texture;back?:string}>=({at,w=.46,h=.614,angle=0,texture,back='#8b7859'})=><group position={at} rotation={[0,angle,0]}>
 <Box at={[0,0,-.014]} size={[w+.035,h+.04,.028]} color={back}/>
 <mesh position={[0,0,.002]} receiveShadow><planeGeometry args={[w,h]}/><meshStandardMaterial map={texture} color="#ded9c9" roughness={.94}/></mesh>
 <Box at={[0,h*.48,.009]} size={[w*.28,.018,.016]} color="#737765" rough={.54} metal={.38}/>
 </group>;
const DeskBase:FC<{children:React.ReactNode;paperLight?:number}>=({children,paperLight=3.1})=>{
 const m=useMats();
 return <>
 <WorldLight color="#162021" density={.018}/>
 <directionalLight position={[2,3,2]} color="#b7c7c4" intensity={.44}/>
 <pointLight position={[-.72,1.85,.38]} color="#e8c28c" intensity={paperLight} distance={6} decay={2}/>
 <spotLight position={[.35,2.6,1.3]} angle={.67} penumbra={.84} intensity={4.7} color="#c3d2d0" distance={8} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.00035}/>
 <Box at={[0,.75,0]} size={[2.55,.14,1.64]} color="#66513f" map={m.wood} rough={.82}/>
 <Box at={[0,.38,-.62]} size={[2.40,.63,.075]} color="#5a4b39" map={m.wood}/>
 <Box at={[0,-.085,0]} size={[8,.17,8]} color="#56615a" map={m.floor}/>
 <Box at={[0,1.48,-1.06]} size={[8,2.96,.15]} color="#58665e" map={m.wall}/>
 {children}
 </>;
};
const QuestionsWorld:FC<{time:number;hypotheses:boolean}>=({time,hypotheses})=>{
 const m=useMats(),tx=useMemo(()=>hypotheses?[
  cardTexture({kicker:'LÍNEA 01',headline:['Suicidio'],detail:['Posibilidad','bajo investigación.'],footer:'NO ES UNA CONCLUSIÓN'}),
  cardTexture({kicker:'LÍNEA 02',headline:['Homicidio'],detail:['Posibilidad','bajo investigación.'],footer:'NO ES UNA CONCLUSIÓN'})
 ]:[
  cardTexture({kicker:'CAUSA INFORMADA',headline:['Intoxicación'],detail:['Dato reportado','por la Fiscalía.'],footer:'SENTIDO COMÚN · 10 NOV',accent:true}),
  cardTexture({kicker:'CIRCUNSTANCIAS',headline:['Sin respuesta','definitiva'],detail:['La causa no explica','por sí sola lo ocurrido.'],footer:'CONSULTA EDITORIAL'})
 ],[hypotheses]);useEffect(()=>()=>tx.forEach(t=>t.dispose()),[tx]);
 const p=tween(time,0,hypotheses?5:7),pose:Pose=hypotheses?{at:vMix([.055,1.58,2.75],[-.04,1.55,2.49],p),look:[0,1.16,-.19],fov:40}:time<3.2?{at:vMix([-.41,1.58,2.25],[-.25,1.54,2.06],tween(time,0,3.2)),look:[-.22,1.16,-.19],fov:39}:{at:vMix([.36,1.54,2.25],[.27,1.51,2.06],tween(time,3.2,7)),look:[.22,1.16,-.19],fov:39};
 return <DeskBase paperLight={2.2}>
 <Camera pose={pose}/>
 <group position={[0,0,-.03]}>
 <UprightCard at={[-.258,1.34,-.20]} w={.465} h={.62} angle={.025} texture={tx[0]} back="#827054"/>
 <UprightCard at={[.258,1.34,-.20]} w={.465} h={.62} angle={-.025} texture={tx[1]} back="#827054"/>
 {[-1,1].map(s=><group key={s}>
  <Box at={[s*.258,.842,-.25]} size={[.43,.043,.24]} color="#7d674c" map={m.wood}/>
  <Rod a={[s*.258,.86,-.33]} b={[s*.258,1.59,-.25]} radius={.014} color="#4c5247" metal={.31}/>
 </group>)}
 </group>
 <Envelope at={[-.57,.831,.14]} w={.36} h={.21} angle={-.20} map={m.paper}/>
 <Box at={[.61,.832,.07]} size={[.30,.026,.40]} color="#535e55" map={m.wood} rotation={[0,.17,0]}/>
 <Dust time={time} center={[0,1.5,.10]} spread={[1.3,.75,.6]} count={25}/>
 </DeskBase>;
};
const StreetLamp:FC<{at:V;near?:boolean}>=({at,near=false})=><group position={at}>
 <mesh position={[0,1.83,0]} castShadow><cylinderGeometry args={[.045,.065,3.66,12]}/><meshStandardMaterial color="#344441" roughness={.72} metalness={.31}/></mesh>
 <Rod a={[0,3.62,0]} b={[-.46,3.62,-.035]} radius={.04} color="#394744" metal={.33}/>
 <mesh position={[-.46,3.52,-.035]}><cylinderGeometry args={[.12,.21,.18,24]}/><meshStandardMaterial color="#3e4941" roughness={.68} metalness={.36}/></mesh>
 <mesh position={[-.46,3.414,-.035]} rotation={[Math.PI/2,0,0]}><circleGeometry args={[.14,28]}/><meshStandardMaterial color="#f5d9a6" emissive="#ffd18e" emissiveIntensity={2.0} side={T.DoubleSide}/></mesh>
 <pointLight position={[-.46,3.33,-.035]} color="#f1c68c" intensity={near?52:24} distance={near?12:9} decay={2}/>
 </group>;
const Facade:FC<{side:number;z:number;index:number;wall:T.Texture;wood:T.Texture}>=({side,z,index,wall,wood})=>{
 const height=2.64+.32*(index%3),x=side*(2.98+.06*(index%2)),col=['#68766b','#7b8171','#797460','#586b65'][index%4];
 return <group position={[x,0,z]} rotation={[0,side===1?-Math.PI/2:Math.PI/2,0]}>
 <Box at={[0,height/2,-.12]} size={[3.1,height,.24]} color={col} map={wall}/>
 <Box at={[0,height+.04,.02]} size={[3.14,.15,.44]} color="#4e5b51" map={wall}/>
 <Box at={[0,.17,.035]} size={[3.12,.30,.10]} color="#656b5c" map={wall}/>
 <Box at={[-.81,1.04,.03]} size={[.73,2.08,.08]} color="#424e46" map={wood}/>
 <Box at={[-.81,2.08,.06]} size={[.88,.11,.15]} color="#5e6a5e" map={wall}/>
 <Box at={[.60,1.56,.04]} size={[1.00,.85,.07]} color="#34453e" map={wood}/>
 <WarmPane at={[.60,1.56,.083]} size={[.84,.69]} color={index%3===0?'#d6b380':'#627b75'} power={index%3===0?.80:.09}/>
 <Box at={[.60,1.56,.095]} size={[.038,.73,.04]} color="#444c40"/>
 <Box at={[.60,1.56,.095]} size={[.90,.035,.04]} color="#444c40"/>
 <Box at={[.60,1.11,.115]} size={[1.10,.08,.19]} color="#93927a" map={wall}/>
 </group>;
};
const NightStreet:FC<{time:number}>=({time})=>{
 const m=useMats(),p=tween(time,0,6);
 return <>
 <WorldLight color="#17262a" density={.043}/>
 <Camera pose={{at:vMix([.22,1.55,2.7],[-.28,1.68,4.28],p),look:[.03,1.07,-10.6],fov:40}}/>
 <directionalLight position={[-3,7,3]} color="#a8bec5" intensity={1.52}/>
 <pointLight position={[-1.4,2.7,2.5]} color="#e9c69a" intensity={12} distance={8} decay={2}/>
 <pointLight position={[1.1,1.9,-5.7]} color="#91b6bd" intensity={11} distance={8} decay={2}/>
 <Box at={[0,-.09,-6.5]} size={[6.3,.17,35]} color="#65716c" map={m.floor} rough={.57}/>
 {[-1,1].map(side=><group key={side}>
  <Box at={[side*2.51,.06,-6.5]} size={[.86,.17,35]} color="#777f72" map={m.floor}/>
  <Box at={[side*2.10,.055,-6.5]} size={[.14,.16,35]} color="#92937d" map={m.floor}/>
  {Array.from({length:8},(_,i)=><Facade key={i} side={side} z={4-i*3.25} index={i+(side===1?0:2)} wall={m.wall} wood={m.wood}/>)}
  {[2,-6.5,-15].map((z,i)=><StreetLamp key={i} at={[side*2.20,.15,z+(side===1?0:-3.2)]} near={i===0}/>)}
 </group>)}
 {Array.from({length:14},(_,i)=><Box key={i} at={[0,.002,4-i*2.2]} size={[.034,.004,.68]} color="#96947a" rough={.91} shadow={false}/>)}
 {/* Low, physically located foreground curb catches warm light and gives parallax. */}
 <Box at={[-2.19,.16,2.27]} size={[.12,.32,.55]} color="#657064" map={m.floor}/>
 <Dust time={time} center={[1.6,2.1,.5]} spread={[1.25,1.4,2.2]} count={28}/>
 </>;
};
const ConsularWorld:FC<{time:number}>=({time})=>{
 const m=useMats(),p=tween(time,0,6);
 const tex=useMemo(()=>cardTexture({kicker:'SEGUIMIENTO · 10 NOV',headline:['Cuerpos no','reclamados'],detail:['Hasta esa fecha,','según lo informado.','Contacto consular reportado.'],footer:'SENTIDO COMÚN · 10 NOV',accent:true}),[]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 return <DeskBase paperLight={2.3}>
 <Camera pose={{at:vMix([.15,2.37,1.23],[-.10,2.15,1.02],p),look:[-.015,.83,.21],fov:39}}/>
 <Envelope at={[-.10,.835,-.16]} w={.58} h={.36} angle={-.22} map={m.paper}/>
 <group position={[.04,.852,.02]} rotation={[0,.07,0]}>
  <Box at={[0,0,0]} size={[.46,.012,.62]} color="#9e8764" map={m.paper}/>
  <Paper at={[0,.012,0]} w={.42} h={.56} texture={tex}/>
  <Box at={[0,.016,-.26]} size={[.14,.011,.024]} color="#666d60" metal={.41}/>
 </group>
 <Envelope at={[.56,.83,-.21]} w={.34} h={.24} angle={.21} map={m.paper}/>
 <Rod a={[-.43,.835,.24]} b={[-.32,.835,.05]} radius={.007} color="#384945" metal={.40}/>
 <Dust time={time} center={[.1,1.18,-.11]} spread={[.9,.7,.7]} count={22}/>
 </DeskBase>;
};
const TimelineSet:FC<{time:number}>=({time})=>{
 const m=useMats();
 const textures=useMemo(()=>[
 cardTexture({kicker:'04 NOV 2026',headline:['El hallazgo'],detail:['Reporte inicial','en Tepic.'],footer:'NAYARIT.TV · 4 NOV'}),
 cardTexture({kicker:'09–10 NOV 2026',headline:['Fiscalía','informa'],detail:['Causa reportada.','Líneas de investigación.'],footer:'REPORTEROS MX / SENTIDO COMÚN'}),
 cardTexture({kicker:'07 DIC 2026',headline:['Corte','editorial'],detail:['Sin resolución pública','definitiva localizada.'],footer:'CONSULTA EDITORIAL',accent:true})
 ],[]);useEffect(()=>()=>textures.forEach(t=>t.dispose()),[textures]);
 const index=time<3?0:time<6?1:2,local=time-index*3,p=tween(local,0,3),x=(index-1)*.68;
 return <>
 <WorldLight color="#142021" density={.018}/>
 <Camera pose={{at:vMix([x+.10,1.64,2.03],[x-.04,1.59,1.82],p),look:[x,1.25,-.28],fov:41}}/>
 <directionalLight position={[-1,3,2]} color="#b9c7bf" intensity={.56}/>
 <pointLight position={[-1.12,2.2,.36]} color="#ebc18b" intensity={4.2} distance={6} decay={2}/>
 <pointLight position={[1.12,2.2,.38]} color="#b0c4bc" intensity={4.4} distance={6} decay={2}/>
 <Box at={[0,1.54,-.63]} size={[5.0,3.1,.15]} color="#617065" map={m.wall}/>
 <Box at={[0,1.44,-.43]} size={[2.40,1.24,.14]} color="#8b7959" map={m.wood}/>
 <Box at={[0,1.44,-.345]} size={[2.31,1.15,.04]} color="#b29d79" map={m.paper}/>
 {textures.map((tx,i)=><UprightCard key={i} at={[(i-1)*.68,1.48,-.30]} w={.53} h={.7067} angle={0} texture={tx}/>)}
 <Rod a={[-.72,1.035,-.275]} b={[.72,1.035,-.275]} radius={.0035} color="#9a4234"/>
 {textures.map((_,i)=><mesh key={i} position={[(i-1)*.68,1.035,-.26]}><sphereGeometry args={[.014,12,10]}/><meshStandardMaterial color="#9a4636" roughness={.7}/></mesh>)}
 <Box at={[0,.81,-.36]} size={[2.43,.10,.33]} color="#726047" map={m.wood}/>
 </>;
};
const Threshold:FC<{time:number;closing:boolean}>=({time,closing})=>{
 const m=useMats(),p=tween(time,0,closing?7:5),open=closing?.48:.20+.31*tween(time,.4,4.3);
 const pose:Pose=closing?{at:vMix([-.53,1.55,2.31],[-.73,1.58,3.12],p),look:[.12,1.36,-3.1],fov:39}:{at:vMix([-.41,1.53,2.56],[-.20,1.48,1.93],p),look:[.04,1.30,-2.5],fov:40};
 return <>
 <WorldLight color="#131e20" density={.055}/>
 <Camera pose={pose}/>
 <spotLight position={[-.58,2.60,-2.85]} color="#ebc68e" intensity={26} angle={.79} penumbra={.81} distance={8} decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-.0004}/>
 <pointLight position={[.19,1.96,-3.0]} color="#d8ac75" intensity={11} distance={7} decay={2}/>
 <pointLight position={[-1.02,1.93,2.0]} color="#96adb0" intensity={3.1} distance={6} decay={2}/>
 <Box at={[0,-.085,-2.0]} size={[3.8,.17,10]} color="#5c665c" map={m.floor} rough={.76}/>
 {[-1,1].map(s=><Box key={s} at={[s*1.88,1.47,-2.0]} size={[.19,2.94,10]} color="#6a786b" map={m.wall}/>)}
 <Box at={[0,2.97,-2.0]} size={[3.8,.17,10]} color="#566258" map={m.wall}/>
 <Box at={[-1.22,1.45,-1.55]} size={[1.27,2.9,.24]} color="#889083" map={m.wall}/>
 <Box at={[1.22,1.45,-1.55]} size={[1.27,2.9,.24]} color="#818a7a" map={m.wall}/>
 <Box at={[0,2.58,-1.55]} size={[1.32,.68,.24]} color="#818a7a" map={m.wall}/>
 <DoorTrim z={-1.40} wood={m.wood}/>
 <group position={[-.55,0,-1.57]} rotation={[0,open,0]}>
  <Box at={[.51,1.06,0]} size={[1.02,2.12,.068]} color="#69543e" map={m.wood}/>
  {[.58,1.55].map(y=><group key={y}>
   <Box at={[.51,y,.041]} size={[.82,.78,.012]} color="#8a6d50" map={m.wood}/>
   <Box at={[.51,y,.050]} size={[.74,.69,.007]} color="#70563e" map={m.wood}/>
  </group>)}
  <mesh position={[.88,1.05,.069]} castShadow><sphereGeometry args={[.037,20,14]}/><meshStandardMaterial color="#b49e6f" metalness={.60} roughness={.45}/></mesh>
 </group>
 <Box at={[0,1.47,-5.6]} size={[3.8,2.94,.16]} color="#7d806e" map={m.wall}/>
 <WarmPane at={[.44,1.8,-5.49]} size={[.86,1.26]} color="#d7b078" power={.64}/>
 <Box at={[.44,1.8,-5.46]} size={[.045,1.26,.05]} color="#626754"/>
 <Box at={[.44,1.8,-5.46]} size={[.86,.045,.05]} color="#626754"/>
 <Dust time={time} center={[.42,1.43,-2.4]} spread={[.85,1.75,1.8]} count={45}/>
 </>;
};
const overlayData=(mode:ClosingMode,time:number)=>{
 switch(mode){
 case 'incognita':return {tag:'CAUSA ≠ CIRCUNSTANCIAS',lines:time<3.2?['Se conoce la causa.']:['No así las','circunstancias.'],source:'Sentido Común · 10 nov 2026',note:'FICHAS EDITORIALES · NO DOCUMENTOS OFICIALES'};
 case 'lineas':return {tag:'DOS LÍNEAS DE INVESTIGACIÓN',lines:['Dos posibilidades.','Ninguna conclusión.'],source:'Reporteros MX · 9 nov 2026',note:'HIPÓTESIS REPORTADAS · SIN ATRIBUIR RESPONSABILIDADES'};
 case 'silencio':return {tag:'ANTES DEL HALLAZGO',lines:time<3?['¿Qué ocurrió antes','del último abrazo?']:['Preguntas que siguen','sin respuesta pública.'],source:'',note:'ILUSTRACIÓN 3D · NO ES EL LUGAR REAL'};
 case 'consulado':return {tag:'10 NOV · SEGUIMIENTO',lines:['Nadie había reclamado','sus cuerpos.'],source:'Sentido Común · 10 nov 2026',note:'FICHA EDITORIAL · NO DOCUMENTO OFICIAL'};
 case 'estado':return {tag:'CRONOLOGÍA PÚBLICA',lines:time<3?['04 NOV · Hallazgo']:time<6?['09–10 NOV · Avances']:['07 DIC · Sin resolución','pública localizada.'],source:'Consulta editorial · 7 dic 2026',note:'FECHAS DE REPORTES Y CORTE EDITORIAL'};
 case 'cierre-umbral':return {tag:'EL HALLAZGO',lines:['Las puertas','se abrieron.'],source:'',note:'ESCENA SIMBÓLICA · NO RECONSTRUCCIÓN REAL'};
 case 'cierre-pregunta':return {tag:'CORTE EDITORIAL · 07 DIC',lines:['El misterio','permanece.'],source:'Sin explicación pública definitiva',note:'ILUSTRACIÓN 3D · NO ES EL LUGAR REAL'};
 }
};
const EditorialOverlay:FC<{mode:ClosingMode;time:number;guide?:boolean}>=({mode,time,guide})=>{
 const d=overlayData(mode,time),closing=mode==='cierre-pregunta',local=mode==='estado'?time%3:mode==='incognita'&&time>=3.2?time-3.2:mode==='silencio'&&time>=3?time-3:time;
 const alpha=smooth((local-.08)/.42);
 return <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
 <defs><linearGradient id="close-shade" x1="0" x2="0" y1="0" y2="1"><stop offset=".55" stopColor="#0a1012" stopOpacity="0"/><stop offset=".79" stopColor="#0a1012" stopOpacity=".72"/><stop offset="1" stopColor="#0a1012" stopOpacity=".99"/></linearGradient></defs>
 <rect width="720" height="1280" fill="url(#close-shade)"/>
 <g opacity={alpha} transform={'translate(0 '+(9*(1-alpha))+')'}>
 <path d="M50 817H111" stroke="#b54032" strokeWidth="3"/>
 <text x="50" y="856" fontFamily="DejaVu Sans Mono, monospace" fontSize="18" fontWeight="bold" letterSpacing="1.1" fill="#dfb66d">{d.tag}</text>
 {d.lines.map((s,i)=><text key={s} x="50" y={913+i*51} fontFamily="Georgia, Times New Roman, serif" fontSize={closing?52:42} fontWeight="bold" fill="#f2e6ce">{s}</text>)}
 {d.source&&<text x="50" y="1024" fontFamily="DejaVu Sans Mono, monospace" fontSize="15" fill="#d0c2a9">{d.source}</text>}
 </g>
 {mode==='estado'&&<g>{[0,1,2].map(i=><rect key={i} x={50+i*207} y="1052" width="195" height="3" fill={time>=i*3?'#b24b38':'#6b6f62'} opacity={time>=i*3?1:.52}/>)}</g>}
 <text x="360" y="1105" textAnchor="middle" fontFamily="DejaVu Sans Mono, monospace" fontSize={mode==='lineas'?12.5:13.5} fill="#ded2ba">{d.note}</text>
 {guide&&<text x="360" y="1213" textAnchor="middle" fontFamily="monospace" fontSize="13" fill="#d6be8f">LOCUCIÓN GUÍA · NO PUBLICAR</text>}
 </svg>;
};
export const ClosingWorld:FC<{mode:ClosingMode;guide?:boolean}>=({mode,guide})=>{
 const {fps}=useVideoConfig(),time=useCurrentFrame()/fps;
 return <AbsoluteFill style={{background:'#10191b'}}>
 <CinematicGrade vignette={.23} contrast={1.035} saturation={.76}>
 <ThreeStage cameraPosition={[0,1.5,2.5]} fov={40} ambient={.12} keyLight={.20} shadows>
  {mode==='incognita'||mode==='lineas'?<QuestionsWorld key={mode} hypotheses={mode==='lineas'} time={time}/>:mode==='silencio'?<NightStreet time={time}/>:mode==='consulado'?<ConsularWorld time={time}/>:mode==='estado'?<TimelineSet time={time}/>:<Threshold time={time} closing={mode==='cierre-pregunta'}/>}
 </ThreeStage>
 </CinematicGrade>
 <EditorialOverlay mode={mode} time={time} guide={guide}/>
 </AbsoluteFill>;
};
