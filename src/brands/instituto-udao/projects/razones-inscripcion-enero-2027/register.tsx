import React from 'react';
import {AbsoluteFill, Composition, getStaticFiles, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {DURATION, FPS, HEIGHT, WIDTH, renderFrame} from './art';

const MIX_PATH = 'brands/instituto-udao/projects/razones-inscripcion-enero-2027/mezcla.m4a';

const UdaoAdmissions: React.FC = () => {
  const frame = useCurrentFrame();
  const mix = getStaticFiles().find((file) => file.name === MIX_PATH);
  return <AbsoluteFill style={{backgroundColor:'#11151C'}}>
    <AbsoluteFill dangerouslySetInnerHTML={{__html:renderFrame(frame)}} />
    {mix ? <Audio src={mix.src} /> : null}
  </AbsoluteFill>;
};

export default function Register() {
  return <Composition id="InstitutoUdao-RazonesInscripcion-Enero2027" component={UdaoAdmissions} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />;
}
