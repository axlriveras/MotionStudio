import React from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH, renderFrame} from './art';

const UdaoAdmissions: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor:'#11151C'}} dangerouslySetInnerHTML={{__html:renderFrame(frame)}} />;
};

export default function Register() {
  return <Composition id="InstitutoUdao-RazonesInscripcion-Enero2027" component={UdaoAdmissions} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />;
}
