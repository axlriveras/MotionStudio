import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
const ink='#151515', pink='#ed0062', paper='#f8edda', orange='#ff6700';
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,1,.36,1)});
export function Intro(){
 const f=useCurrentFrame(), a=ease(f,0,20), b=ease(f,12,35), c=ease(f,28,55), wipe=ease(f,96,116), q=ease(f,110,132), end=ease(f,130,152);
 return <AbsoluteFill style={{background:paper,fontFamily:'Arial, Helvetica, sans-serif'}}>
 <svg viewBox="0 0 1080 1920" width="100%" height="100%" fontWeight="900">
 <defs>
 <pattern id="introDots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="3.2" fill={ink}/></pattern>
 <pattern id="introLightDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="3" fill={paper}/></pattern>
 <clipPath id="introCircle"><circle cx="760" cy="1040" r="440"/></clipPath>
 </defs>
 <rect width="1080" height="1920" fill={paper}/>
 <g opacity={a} transform={`translate(0,${(1-a)*65})`}>
 <text x="100" y="410" fontSize="100" letterSpacing="-5" fill={ink}>Si nadie</text>
 <text x="100" y="550" fontSize="144" letterSpacing="-7" fill={ink} opacity={b}>recuerda</text>
 </g>
 <g opacity={c} transform={`translate(${(1-c)*240},0)`}>
 <circle cx="760" cy="1040" r="440" fill={orange}/>
 <g clipPath="url(#introCircle)"><rect x="540" y="620" width="540" height="860" fill="url(#introDots)" opacity=".22"/></g>
 <g transform="rotate(-8 500 1020)">
 <rect x="55" y="815" width="925" height="345" fill={ink} transform="translate(13 15)"/>
 <rect x="55" y="815" width="925" height="345" fill={pink}/>
 <text x="100" y="955" fontSize="132" letterSpacing="-6" fill={paper}>TU</text>
 <text x="100" y="1100" fontSize="176" letterSpacing="-9" fill={paper}>MARCA.</text>
 </g>
 <path d="M100 1340 H350 M100 1360 H270" stroke={ink} strokeWidth="7"/>
 </g>
 <g transform={`translate(0,${1920*(1-wipe)})`}><rect width="1080" height="1920" fill={ink}/><path d="M760 0 H1080 V1920 H980Z" fill="url(#introLightDots)" opacity=".35"/></g>
 <g opacity={q} transform={`translate(0,${(1-q)*70})`}>
 <text x="100" y="570" fontSize="94" letterSpacing="-4" fill={paper}>¿De qué sirve</text>
 <text x="100" y="700" fontSize="112" letterSpacing="-5" fill={paper}>que todos</text>
 <g transform={`translate(${(1-end)*-200},0) rotate(-5 500 1050)`} opacity={end}>
 <rect x="75" y="860" width="850" height="340" fill={orange}/>
 <text x="110" y="1000" fontSize="150" letterSpacing="-7" fill={ink}>LA</text>
 <text x="110" y="1150" fontSize="174" letterSpacing="-8" fill={ink}>VEAN?</text>
 </g>
 <path d="M110 1320 H880" stroke={pink} strokeWidth="14" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease(f,145,165)}/>
 </g>
 </svg></AbsoluteFill>;
}
