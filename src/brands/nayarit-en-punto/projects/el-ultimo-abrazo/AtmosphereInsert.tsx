import type {FC} from 'react';
import {AbsoluteFill,staticFile,useCurrentFrame} from 'remotion';
import {CinematicGrade,CinematicShot,type CameraMove} from '../../../../shared/cinematic/motion';

export type AtmosphereMode='vecinos'|'umbral'|'silencio'|'cierre-umbral';
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const smooth=(n:number)=>{const x=clamp(n);return x*x*(3-2*x);};
const mono='DejaVu Sans Mono, monospace',serif='Georgia, Times New Roman, serif';
const base='brands/nayarit-en-punto/projects/el-ultimo-abrazo/generated-preview/plates/';
const config:Record<Exclude<AtmosphereMode,'cierre-umbral'>,{file:string;move:CameraMove;intensity:number;warmth:number}>={
 vecinos:{file:'ventana.png',move:'pan-right',intensity:.65,warmth:.03},
 umbral:{file:'pasillo.png',move:'push',intensity:.82,warmth:.08},
 silencio:{file:'silencio.png',move:'pull',intensity:.60,warmth:0},
};
const LightThreshold:FC<{p:number}>=({p})=>{
 const x=447+9*smooth(p);
 return <svg viewBox="0 0 720 1280" width="100%" height="100%">
  <defs>
   <linearGradient id="threshold-wall" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#151a19"/><stop offset=".65" stopColor="#0a1111"/><stop offset="1" stopColor="#080c0b"/></linearGradient>
   <radialGradient id="threshold-glow" cx=".68" cy=".46" r=".57"><stop stopColor="#ae976b" stopOpacity=".28"/><stop offset=".45" stopColor="#7c6d50" stopOpacity=".07"/><stop offset="1" stopColor="#0d1312" stopOpacity="0"/></radialGradient>
   <linearGradient id="threshold-light" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#e3c58e" stopOpacity=".88"/><stop offset=".23" stopColor="#c6ad78" stopOpacity=".44"/><stop offset="1" stopColor="#c6ad78" stopOpacity="0"/></linearGradient>
   <linearGradient id="threshold-floor" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b5a173" stopOpacity=".28"/><stop offset="1" stopColor="#b5a173" stopOpacity="0"/></linearGradient>
   <filter id="threshold-haze"><feGaussianBlur stdDeviation="24"/></filter>
   <pattern id="threshold-texture" width="113" height="91" patternUnits="userSpaceOnUse">{Array.from({length:100},(_,i)=>{const n=(k:number)=>((Math.sin(k*78.233+3.81)*43758.5453)%1+1)%1;return <circle key={i} cx={n(i+90)*113} cy={n(i+199)*91} r={.18+n(i+410)*.9} fill={i%3?'#bcb39a':'#060908'} opacity={.08+n(i+267)*.13}/>;})}</pattern>
  </defs>
  <rect width="720" height="1280" fill="url(#threshold-wall)"/>
  <rect width="720" height="1280" fill="url(#threshold-glow)"/>
  <g transform={'translate('+(12-24*p)+' 0)'}>
   <path d={'M44 93L'+(x-16)+' 140L'+(x-16)+' 1026L45 1146Z'} fill="#111716" stroke="#252b26" strokeWidth="3"/>
   <path d={'M'+(x-15)+' 137L'+(x+18)+' 141L'+(x+18)+' 1015L'+(x-15)+' 1031Z'} fill="#070b0a"/>
   <path d={'M'+x+' 153L'+(x+9)+' 154L'+(x+9)+' 1020L'+x+' 1024Z'} fill="#d9bc84" opacity={.68-.14*p}/>
   <path d={'M'+x+' 170L'+(x+100)+' 205L'+(x+92)+' 1002L'+x+' 1021Z'} fill="url(#threshold-light)" filter="url(#threshold-haze)" opacity=".75"/>
   <path d={'M'+x+' 1019L'+(x+14)+' 1023L674 1280H202Z'} fill="url(#threshold-floor)" filter="url(#threshold-haze)"/>
  </g>
  <rect width="720" height="1280" fill="url(#threshold-texture)" opacity=".54"/>
 </svg>;
};
export const AtmosphereInsert:FC<{mode:AtmosphereMode;duration:number;guide?:boolean}>=({mode,duration,guide})=>{
 const frame=useCurrentFrame(),p=clamp(frame/Math.max(1,duration-1)),fade=smooth((frame-3)/18);
 const closing=mode==='cierre-umbral',setup=closing?null:config[mode];
 return <AbsoluteFill style={{background:'#0b1010'}}>
  {setup?<CinematicGrade contrast={1.12} saturation={.56} warmth={setup.warmth} vignette={.38}><CinematicShot layers={[{src:staticFile(base+setup.file),depth:.8}]} move={setup.move} intensity={setup.intensity} frames={duration}/></CinematicGrade>:<LightThreshold p={p}/>}
  <svg viewBox="0 0 720 1280" width="100%" height="100%" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
   <defs><linearGradient id="insert-shadow" x1="0" y1="0" x2="0" y2="1"><stop offset=".50" stopColor="#090d0d" stopOpacity="0"/><stop offset=".75" stopColor="#090d0d" stopOpacity=".44"/><stop offset="1" stopColor="#090d0d" stopOpacity=".91"/></linearGradient></defs>
   <rect width="720" height="1280" fill="url(#insert-shadow)"/>
   <g opacity={fade}>
    {mode==='vecinos'&&<g transform={'translate(0 '+(9-9*fade)+')'}>
     <text x="53" y="876" fontFamily={mono} fontSize="18" fill="#d6b47e" letterSpacing="1.5">ALERTA VECINAL</text>
     <path d="M53 900H107" stroke="#bd513b" strokeWidth="2.5"/>
     <text x="53" y="967" fontFamily={serif} fontSize="43" fill="#f1e5d1" fontWeight="bold">Un olor llamó</text>
     <text x="53" y="1015" fontFamily={serif} fontSize="43" fill="#f1e5d1" fontWeight="bold">la atención.</text>
     <text x="53" y="1090" fontFamily={mono} fontSize="15" fill="#c7bb9e">Meridiano · 4 nov 2026</text>
    </g>}
    {mode==='umbral'&&<g>
     <text x="53" y="940" fontFamily={mono} fontSize="17" letterSpacing="2" fill="#d6b47e">EL HALLAZGO</text>
     <text x="53" y="1008" fontFamily={serif} fontSize="42" fontWeight="bold" fill="#f1e5d1">Una investigación</text>
     <text x="53" y="1056" fontFamily={serif} fontSize="42" fontWeight="bold" fill="#f1e5d1">comenzó.</text>
     <text x="53" y="1111" fontFamily={mono} fontSize="15" fill="#c7bb9e">Nayarit.tv · 4 nov 2026</text>
    </g>}
    {mode==='silencio'&&<g>
     <text x="360" y="850" textAnchor="middle" fontFamily={mono} fontSize="17" letterSpacing="2" fill="#d6b47e">ANTES DEL HALLAZGO</text>
     <text x="360" y="932" textAnchor="middle" fontFamily={serif} fontSize="42" fill="#f1e5d1">¿Qué ocurrió?</text>
     <path d="M300 963H420" stroke="#b6503c" strokeWidth="2"/>
    </g>}
    {closing&&<g opacity={smooth(p*2.4)}>
     <text x="54" y="890" fontFamily={mono} fontSize="17" letterSpacing="1.4" fill="#d6b47e">EL HALLAZGO FUE DOCUMENTADO</text>
     <text x="54" y="968" fontFamily={serif} fontSize="44" fontWeight="bold" fill="#f1e5d1">Las puertas</text>
     <text x="54" y="1018" fontFamily={serif} fontSize="44" fontWeight="bold" fill="#f1e5d1">se abrieron.</text>
    </g>}
   </g>
   <text x="360" y="1162" textAnchor="middle" fontFamily={mono} fontSize="13" fill="#c2b89f">{closing?'IMAGEN SIMBÓLICA · NO ES UNA RECONSTRUCCIÓN':'ILUSTRACIÓN DE AMBIENTE · NO ES EL LUGAR REAL'}</text>
   {guide&&<text x="360" y="1223" textAnchor="middle" fontFamily={mono} fontSize="13" fill="#d6be8f">LOCUCIÓN GUÍA · NO PUBLICAR</text>}
  </svg>
 </AbsoluteFill>;
};
