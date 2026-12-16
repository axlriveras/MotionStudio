import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';

const ink='#151515', accent='#ed0062', paper='#f8edda';
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,1,.36,1)});
const serif='Arial, Helvetica, sans-serif';
function Post({i,frame}:{i:number;frame:number}){
 const p=ease(frame,28+i*6,53+i*6), out=ease(frame,101+i*4,128+i*4);
 const colors=['#ff6700','#151515','#ed0062'];
 return <g transform={`translate(${190+i*245},${760+(1-p)*230-out*500+Math.abs(i-1)*45}) rotate(${(i-1)*9*p},130,190)`} opacity={p*(1-out)}>
 <rect x="0" y="12" width="260" height="380" rx="24" fill="#42352a" opacity=".08"/>
 <rect width="260" height="380" rx="24" fill="#fffdf8" stroke="white" strokeWidth="14"/>
 <rect x="20" y="20" width="220" height="235" rx="12" fill={colors[i]}/>
 {i===0?<><circle cx="130" cy="130" r="78" fill="#ed0062"/><path d="M45 200 Q130 45 215 200" fill="none" stroke="#f6d9c7" strokeWidth="4"/></>:i===1?<><text x="130" y="120" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="46" fill="#ffffff">Make</text><text x="130" y="170" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontStyle="italic" fontSize="45" fill="#ffffff">it matter.</text></>:<><ellipse cx="130" cy="130" rx="75" ry="92" fill="#ff6700"/><ellipse cx="130" cy="130" rx="44" ry="61" fill="#ed0062"/></>}
 <rect x="22" y="277" width="140" height="10" rx="5" fill="#aaa297"/><rect x="22" y="299" width="207" height="8" rx="4" fill="#e2dcd2"/>
 <path d="M26 342 C10 326 35 316 42 332 C49 316 74 326 58 342 L42 356 Z" fill="none" stroke="#8b8175" strokeWidth="3"/>
 <circle cx="88" cy="340" r="12" fill="none" stroke="#8b8175" strokeWidth="3"/>
 </g>;
}
export function Intro(){
 const f=useCurrentFrame(), first=ease(f,0,22), second=ease(f,15,39), question=ease(f,116,143), leave=ease(f,105,125), button=ease(f,65,85), click=ease(f,88,96);
 return <AbsoluteFill style={{background:paper,fontFamily:'Arial, sans-serif',color:ink}}>
 <svg viewBox="0 0 1080 1920" width="100%" height="100%">
 <defs><linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff4df"/><stop offset="1" stopColor="#f4dfbd"/></linearGradient><pattern id="grain" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".65" fill="#8e7863" opacity=".13"/></pattern></defs>
 <rect width="1080" height="1920" fill="url(#paper)"/><rect width="1080" height="1920" fill="url(#grain)"/><g opacity=".95" transform={`translate(0,${Math.sin(f*.025)*22})`}><path d="M-120 1100 Q-80 710 270 820 T660 1050 Q790 1330 360 1430 T-120 1100" fill="#ed0062"/><path d="M690 770 Q1050 610 1170 890 L1160 1390 Q860 1500 740 1250 T690 770" fill="#ff6700"/></g>
 {[0,1,2,3].map(i=><rect key={i} x={90+i*230} y="200" width="210" height="5" rx="2.5" fill={i===0?accent:'#d9d0c4'}/>)}
 <text x="90" y="275" fontSize="25" letterSpacing="5" fontWeight="700" fill={accent} stroke="#fffaf0" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke fill">STAY SEE | 2026</text>
 <g opacity={first*(1-leave)} transform={`translate(0,${(1-first)*65-leave*120})`}>
 <text x="90" y="445" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="91" fill={ink} stroke="#fffaf0" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke fill">Si nadie recuerda</text>
 <text x="90" y="570" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontStyle="italic" fontSize="130" fill={accent} opacity={second} stroke="#fffaf0" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke fill">tu marca...</text>
 </g>
 {[0,1,2].map(i=><Post key={i} i={i} frame={f}/>)}
 <g opacity={button*(1-leave)} transform={`translate(540,1320) scale(${(.9+button*.1)*(1-click*.06)})`}>
 <rect x="-210" y="-48" width="420" height="96" rx="48" fill={ink}/><text textAnchor="middle" y="13" fontSize="35" fill="white">¿Te recuerdan?</text>
 </g>
 <g opacity={ease(f,73,85)*(1-leave)} transform={`translate(${820-click*190},${1450-click*110})`}><path d="M0 0 L0 64 L17 47 L32 72 L44 65 L28 41 L53 39 Z" fill="#fff" stroke={ink} strokeWidth="4"/></g>
 <g opacity={question} transform={`translate(0,${(1-question)*95})`}>
 <text x="540" y="790" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="112" fill={ink} stroke="#fffaf0" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke fill">¿De qué sirve</text>
 <text x="540" y="920" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontSize="112" fill={ink} stroke="#fffaf0" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke fill">que todos</text>
 <text x="540" y="1065" textAnchor="middle" fontFamily={serif} fontWeight="900" letterSpacing="-3" fontStyle="italic" fontSize="150" fill={accent} stroke="#fffaf0" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke fill">la vean?</text>
 <path d={`M285 1110 Q540 1140 ${285+510*ease(f,143,165)} 1110`} stroke={accent} strokeWidth="5" fill="none" strokeLinecap="round"/>
 </g>
 <text x="540" y="1630" textAnchor="middle" fontSize="31" fill={ink} opacity={ease(f,45,60)*(1-question)} stroke="#fffaf0" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke fill">Visibilidad no es lo mismo que memoria.</text>
 </svg></AbsoluteFill>;
}
