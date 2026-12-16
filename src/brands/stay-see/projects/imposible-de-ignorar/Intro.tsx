import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, Easing} from 'remotion';
import {ThreeStage} from '../../../../shared/cinematic/three';

const acid='#d5ff39', violet='#8654ff';
const ramp=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
function Field({frame}:{frame:number}){
  const rush=ramp(frame,0,48), scatter=ramp(frame,45,77);
  return <ThreeStage cameraPosition={[0,0,8]} fov={48} ambient={1} keyLight={2}>
    <group rotation={[.1,-.2+rush*.4, -.16+scatter*.3]}>
      {Array.from({length:32},(_,i)=>{
        const x=(random('x'+i)-.5)*9, y=(random('y'+i)-.5)*13;
        const z=-14+random('z'+i)*14+rush*5;
        return <group key={i} position={[x*(1+scatter*1.6),y*(1+scatter*1.6),z]} rotation={[.12,.2*Math.sin(i),.2*Math.sin(i+frame*.04)]}>
          <mesh><boxGeometry args={[1.15,1.65,.08]}/><meshStandardMaterial color={i%4===0?violet:i%4===1?acid:'#262630'} roughness={.36} metalness={.2}/></mesh>
          <mesh position={[0,.27,.05]}><planeGeometry args={[.95,.8]}/><meshBasicMaterial color={i%2?'#17171d':'#eeeeee'}/></mesh>
          {[0,1,2].map(j=><mesh key={j} position={[-.12,-.28-j*.16,.051]}><planeGeometry args={[.68-j*.12,.045]}/><meshBasicMaterial color={i%2?'#eeeeee':'#17171d'}/></mesh>)}
        </group>;
      })}
    </group>
    <mesh position={[0,0,-1]} rotation={[frame*.035,frame*.027,.4]} scale={.35+scatter*1.1}>
      <torusKnotGeometry args={[1,.25,96,12]}/><meshStandardMaterial color={violet} metalness={.65} roughness={.24}/>
    </mesh>
  </ThreeStage>;
}
const beats=[
 {from:0,to:34,lines:['SI NADIE'],size:175,color:'#fff'},
 {from:34,to:66,lines:['RECUERDA'],size:156,color:acid},
 {from:66,to:96,lines:['TU','MARCA'],size:265,color:'#fff'},
 {from:96,to:132,lines:['¿DE QUÉ','SIRVE QUE'],size:145,color:'#fff'},
 {from:132,to:180,lines:['TODOS','LA VEAN?'],size:200,color:acid},
];
export function Intro(){
 const f=useCurrentFrame();
 const beat=beats.find(b=>f>=b.from&&f<b.to)??beats[4];
 const local=f-beat.from, entry=ramp(local,0,9), exit=ramp(f,beat.to-6,beat.to);
 const flash=beats.some(b=>f===b.from);
 return <AbsoluteFill style={{background:'#101010',overflow:'hidden',fontFamily:'Arial, Helvetica, sans-serif'}}>
  <AbsoluteFill><Field frame={f}/></AbsoluteFill>
  <AbsoluteFill style={{background:'linear-gradient(180deg, #09090c55, #09090cbb 40%, #09090c99 65%, #09090c33)'}}/>
  <AbsoluteFill style={{backgroundImage:'repeating-linear-gradient(0deg,transparent 0px,transparent 5px,#ffffff09 6px)',opacity:.6}}/>
  <div style={{position:'absolute',top:220,left:80,right:80,display:'flex',justifyContent:'space-between',color:'#fff',fontSize:28,fontWeight:700,letterSpacing:5}}><span>ATENCIÓN / 01</span><span>{String(f+1).padStart(3,'0')}</span></div>
  <div style={{position:'absolute',top:440,left:0,right:0,height:900,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
   {beat.lines.map((line,i)=><div key={line} style={{fontSize:beat.size,fontWeight:900,letterSpacing:-8,lineHeight:.87,color:beat.color,whiteSpace:'nowrap',transform:`translateY(${(1-entry)*130*(i%2?-1:1)-exit*65}px) scale(${.78+entry*.22+exit*.12}) skewX(${(1-entry)*-12}deg)`,opacity:1-exit*.85,textShadow:'0 8px 35px #0008'}}>{line}</div>)}
  </div>
  <div style={{position:'absolute',left:80,right:80,bottom:260,height:8,background:'#ffffff33'}}><div style={{height:'100%',width:`${(f+1)/180*100}%`,background:acid}}/></div>
  <div style={{position:'absolute',left:80,bottom:190,color:'#fff',fontSize:28,letterSpacing:4}}>VISIBILIDAD ≠ MEMORIA</div>
  {flash&&f>0?<AbsoluteFill style={{background:violet,opacity:.25}}/>:null}
 </AbsoluteFill>;
}
