import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,interpolate,useCurrentFrame,useVideoConfig} from 'remotion';
import {CharacterEngine,LUMA,NOX,move,pulse,type Mood} from '../../../../shared/character-studio/CharacterEngine';
import {CameraDirector,type Shot} from '../../../../shared/character-studio/CameraDirector';
import {RainyStudio} from '../../../../shared/character-studio/RainyStudio';

export const PILOT_FRAMES=450;
const SHOTS:readonly Shot[]=[
  {id:'establish',from:0,end:75,eye:[2.0,2.30,6.25],eyeEnd:[1.10,1.96,5.82],target:[-.38,1.08,-.38],targetEnd:[-.56,.88,.07],fov:42},
  {id:'luma',from:75,end:165,eye:[-.48,1.55,3.35],eyeEnd:[-.61,1.45,3.05],target:[-.76,.80,.40],targetEnd:[-.76,.85,.42],fov:44},
  {id:'nox-entry',from:165,end:255,eye:[1.72,1.78,5.65],eyeEnd:[1.00,1.56,4.65],target:[.45,.87,.32],targetEnd:[.76,.88,.35],fov:44},
  {id:'reaction',from:255,end:360,eye:[.18,1.80,6.4],eyeEnd:[.18,1.80,6.4],target:[.04,.88,.13],targetEnd:[.04,.88,.13],fov:45},
  {id:'payoff',from:360,end:450,eye:[-.22,1.95,6.90],eyeEnd:[-.14,1.78,6.35],target:[.02,.98,.08],targetEnd:[.02,.89,.10],fov:44},
];
type Cue={from:number;end:number;speaker:'Luma'|'Nox'|'Both';text:string;highlight:string};
const CUES:readonly Cue[]=[
  {from:82,end:152,speaker:'Luma',text:'¿Escuchaste eso?',highlight:'eso?'},
  {from:195,end:248,speaker:'Nox',text:'¡Una nueva idea!',highlight:'idea!'},
  {from:264,end:311,speaker:'Luma',text:'¿La hacemos realidad?',highlight:'realidad?'},
  {from:321,end:354,speaker:'Nox',text:'¡Por supuesto!',highlight:'supuesto!'},
  {from:370,end:424,speaker:'Both',text:'¡A trabajar!',highlight:'trabajar!'},
];

function Caption({cue}:{cue:Cue}){
  const frame=useCurrentFrame();
  const alpha=interpolate(frame,[cue.from,cue.from+4,cue.end-4,cue.end],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <div style={{position:'absolute',left:92,right:92,bottom:345,textAlign:'center',opacity:alpha,fontFamily:'Arial, sans-serif'}}>
    <div style={{fontSize:22,fontWeight:800,letterSpacing:5,color:cue.speaker==='Nox'?'#91eee5':'#ffd48a',marginBottom:12,textShadow:'0 3px 8px #090918'}}>{cue.speaker==='Both'?'LUMA + NOX':cue.speaker.toUpperCase()}</div>
    <div style={{fontSize:66,fontWeight:900,lineHeight:1.07,color:'#fff6e7',textShadow:'0 5px 0 #111121, 0 0 12px #10101e, 2px 2px 0 #171626',WebkitTextStroke:'1.4px #171626',textWrap:'balance'}}>
      {cue.text.slice(0,cue.text.lastIndexOf(cue.highlight))}<span style={{color:'#ffd171'}}>{cue.highlight}</span>
    </div>
  </div>;
}

export function CharacterStudioPilot(){
  const frame=useCurrentFrame();const {width,height}=useVideoConfig();
  const cue=CUES.find(c=>frame>=c.from&&frame<c.end);
  const speaking=(who:'Luma'|'Nox')=>Boolean(cue&&(cue.speaker===who||cue.speaker==='Both'));
  const lumaMood:Mood=frame<75?'neutral':frame<165?'curious':frame<200?'surprised':frame<255?'curious':frame<320?'neutral':'happy';
  const noxMood:Mood=frame<200?'surprised':frame<255?'happy':frame<321?'curious':'happy';
  const noxHop=frame<165?0:pulse(frame,165,193);
  const noxX=move(frame,165,193,2.42,.78);
  const lumaGesture=.50*pulse(frame,84,151)+.8*pulse(frame,266,311)+.56*pulse(frame,369,416);
  const noxGesture=.72*pulse(frame,198,246)+.68*pulse(frame,322,353)+.54*pulse(frame,370,422);
  return <AbsoluteFill style={{backgroundColor:'#14162c'}}>
    <ThreeCanvas width={width} height={height} camera={{position:[0,2,6],fov:42,near:.05,far:40}} gl={{antialias:true,alpha:false}} style={{background:'#15172c'}}>
      <CameraDirector shots={SHOTS}/>
      <RainyStudio/>
      <CharacterEngine design={LUMA} position={[-.76,.052,.37]} performance={{
        mood:lumaMood,speaking:speaking('Luma'),gesture:lumaGesture,gaze:frame<75?0:frame<320?.8:0,
        yaw:frame<165?move(frame,100,155,0,.13):move(frame,165,200,.13,.24)-move(frame,340,360,0,.20),
        entrance:1,hop:.3*pulse(frame,175,192)+.45*pulse(frame,370,399)
      }}/>
      {frame>=165&&<CharacterEngine design={NOX} position={[noxX,.052,.40]} scale={.87} phase={2} performance={{
        mood:noxMood,speaking:speaking('Nox'),gesture:noxGesture,gaze:frame<360?-.7:0,
        yaw:move(frame,165,195,-.55,-.14)+move(frame,350,370,0,.14),
        entrance:move(frame,165,174,.82,1),hop:noxHop+.5*pulse(frame,371,400)
      }}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{pointerEvents:'none',background:'radial-gradient(ellipse at 50% 43%,transparent 42%,rgba(9,9,26,.26) 75%,rgba(9,9,26,.70) 100%)'}}/>
    <AbsoluteFill style={{pointerEvents:'none',opacity:.085,mixBlendMode:'soft-light',backgroundImage:'url("data:image/svg+xml,%3Csvg viewBox=%270 0 180 180%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.82%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")',backgroundSize:'180px 180px'}}/>
    {frame<75&&<div style={{position:'absolute',top:178,left:78,right:78,color:'#e8ddc8',fontFamily:'Arial,sans-serif',fontSize:23,fontWeight:700,letterSpacing:5,opacity:interpolate(frame,[0,12,59,74],[0,.80,.80,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}>CHARACTER STUDIO <span style={{color:'#e5ac72'}}> / 01</span></div>}
    {cue&&<Caption cue={cue}/>}
  </AbsoluteFill>;
}
