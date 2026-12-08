import {useMemo} from 'react';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,interpolate,useCurrentFrame,useVideoConfig,staticFile} from 'remotion';
import {CharacterEngine,LUMA,NOX,type Mood} from '../../../../shared/character-studio/CharacterEngine';
import {CameraDirector,type Shot} from '../../../../shared/character-studio/CameraDirector';
import {RainyStudio} from '../../../../shared/character-studio/RainyStudio';
import {keys,accent,jump,landingStretch} from '../../../../shared/character-studio/performance';

import {mouthAt,validateVoiceTrack,type VoiceTrack,type Speaker} from '../../../../shared/character-studio/voice';
import dialogue from './dialogue.json';

export const PILOT_FRAMES=360;
const SHOTS:readonly Shot[]=[
  {id:'establish',from:0,end:48,eye:[1.2,2.1,6.2],eyeEnd:[.65,1.82,5.65],target:[-.69,1.05,-.1],targetEnd:[-.80,.95,.18],fov:43},
  {id:'luma',from:48,end:114,eye:[-.42,1.45,4.30],eyeEnd:[-.55,1.42,4.15],target:[-.75,.84,.40],targetEnd:[-.75,.84,.42],fov:48},
  {id:'nox-entry',from:114,end:180,eye:[1.45,1.85,6.5],eyeEnd:[.75,1.58,5.6],target:[.40,.86,.30],targetEnd:[.63,.88,.30],fov:46},
  {id:'reaction',from:180,end:270,eye:[.10,1.90,7.65],eyeEnd:[.10,1.90,7.65],target:[0,1.04,.12],targetEnd:[0,1.04,.12],fov:47},
  {id:'payoff',from:270,end:360,eye:[-.25,2.12,8.05],eyeEnd:[-.14,1.90,7.5],target:[0,1.1,.08],targetEnd:[0,1.02,.10],fov:47},
];
type Cue={from:number;end:number;speaker:'Luma'|'Nox'|'Both';text:string;highlight:string};
const CUES:readonly Cue[]=dialogue.cues as Cue[];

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

export function CharacterStudioPilot({voice}:{voice?:VoiceTrack}={}){
  const frame=useCurrentFrame();const {width,height,fps,durationInFrames}=useVideoConfig();
  useMemo(()=>{if(voice)validateVoiceTrack(voice,fps,durationInFrames)},[voice,fps,durationInFrames]);
  const cue=CUES.find(c=>frame>=c.from&&frame<c.end);
  const cueActive=(who:Speaker)=>Boolean(cue&&(cue.speaker===who||cue.speaker==='Both'));
  const speaking=(who:Speaker)=>cueActive(who)&&(!voice||voice.envelope[who][frame]>.035);
  const mouth=(who:Speaker)=>voice&&cueActive(who)?mouthAt(voice,who,frame):undefined;
  const lumaMood:Mood=frame<48?'neutral':frame<114?'curious':frame<136?'surprised':frame<180?'curious':frame<234?'neutral':'happy';
  const noxMood:Mood=frame<137?'surprised':frame<180?'happy':frame<234?'curious':'happy';
  const noxHop=jump(frame,114,134)+.42*jump(frame,282,298);
  const noxX=keys(frame,[[114,2.42],[134,.87]]);
  const lumaGesture=.60*accent(frame,55)+.46*accent(frame,79)+.80*accent(frame,185)+.48*accent(frame,208)+.65*accent(frame,283);
  const noxGesture=.80*accent(frame,137)+.48*accent(frame,153)+.83*accent(frame,234)+.65*accent(frame,283);
  const lumaLook=keys(frame,[[48,0],[54,.8],[112,.8],[120,1],[136,.7],[260,.7],[280,0]]);
  const lumaLean=keys(frame,[[105,0],[112,-.06],[119,.14],[125,-.04],[135,0]]);
  const noxLean=keys(frame,[[114,-.17],[123,-.05],[133,.12],[138,-.045],[145,0]]);
  return <AbsoluteFill style={{backgroundColor:'#14162c'}}>
    <ThreeCanvas width={width} height={height} camera={{position:[0,2,6],fov:42,near:.05,far:40}} gl={{antialias:true,alpha:false}} style={{background:'#15172c'}}>
      <CameraDirector shots={SHOTS}/>
      <RainyStudio/>
      <CharacterEngine design={LUMA} position={[-.82,.052,.37]} performance={{
        mood:lumaMood,speaking:speaking('Luma'),mouth:mouth('Luma'),gesture:lumaGesture,gaze:lumaLook,
        yaw:keys(frame,[[48,0],[55,.14],[112,.14],[120,.26],[268,.24],[280,.04]]),
        entrance:1,hop:.32*jump(frame,118,130)+.38*jump(frame,281,297),
        stretch:.55*landingStretch(frame,118,130)+.60*landingStretch(frame,281,297),
        lean:lumaLean,nod:.07*accent(frame,184)-.06*accent(frame,235),armSwing:.38*lumaGesture
      }}/>
      {frame>=114&&<CharacterEngine design={NOX} position={[noxX,.052,.40]} scale={.87} phase={2} performance={{
        mood:noxMood,speaking:speaking('Nox'),mouth:mouth('Nox'),gesture:noxGesture,gaze:keys(frame,[[114,-.7],[265,-.7],[280,0]]),
        yaw:keys(frame,[[114,-.45],[134,-.14],[145,-.20],[270,-.14],[280,0]]),
        entrance:1,hop:noxHop,stretch:landingStretch(frame,114,134)+.65*landingStretch(frame,282,298),
        lean:noxLean,nod:.10*accent(frame,236),armSwing:.48*noxGesture,antennaDrag:keys(frame,[[114,-.16],[123,-.25],[134,.20],[139,-.10],[146,0]])
      }}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{pointerEvents:'none',background:'radial-gradient(ellipse at 50% 43%,transparent 42%,rgba(9,9,26,.26) 75%,rgba(9,9,26,.70) 100%)'}}/>
    <AbsoluteFill style={{pointerEvents:'none',opacity:.085,mixBlendMode:'soft-light',backgroundImage:'url("data:image/svg+xml,%3Csvg viewBox=%270 0 180 180%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.82%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")',backgroundSize:'180px 180px'}}/>
    {frame<48&&<div style={{position:'absolute',top:178,left:78,right:78,color:'#e8ddc8',fontFamily:'Arial,sans-serif',fontSize:23,fontWeight:700,letterSpacing:5,opacity:interpolate(frame,[0,7,37,47],[0,.80,.80,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}>CHARACTER STUDIO <span style={{color:'#e5ac72'}}> / 01</span></div>}
    {cue&&<Caption cue={cue}/>}
    {voice&&<Audio src={staticFile(voice.track)}/>}
  </AbsoluteFill>;
}
