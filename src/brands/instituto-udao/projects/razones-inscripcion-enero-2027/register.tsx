import React from 'react';
import {AbsoluteFill, Composition, getStaticFiles, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {DURATION,FPS,HEIGHT,WIDTH,renderFrameV3} from './art-v3';

const VOICE_PATH='brands/instituto-udao/projects/razones-inscripcion-enero-2027/UDao_Locucion.m4a';
const UdaoAdmissionsV3:React.FC=()=>{
 const frame=useCurrentFrame();
 const voice=getStaticFiles().find(file=>file.name===VOICE_PATH);
 return <AbsoluteFill style={{backgroundColor:'#0C1818'}}>
  <AbsoluteFill dangerouslySetInnerHTML={{__html:renderFrameV3(frame)}}/>
  {voice?<Audio src={voice.src}/>:null}
 </AbsoluteFill>;
};
export default function Register(){
 return <Composition id="InstitutoUdao-RazonesInscripcion-Enero2027" component={UdaoAdmissionsV3} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT}/>;
}
