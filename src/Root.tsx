import type {FC} from 'react';
import {Composition,Folder} from 'remotion';
import {Coordinaciones,defaultTimings,totalFrames,type ReelProps} from './brands/nayarit-en-punto/projects/coordinaciones-morena/Coordinaciones';
export const RemotionRoot:FC=()=> <Folder name="Nayarit-en-Punto">
  <Composition<never,ReelProps> id="NayaritEnPunto-CoordinacionesMorena" component={Coordinaciones} width={1080} height={1920} fps={30} durationInFrames={totalFrames(defaultTimings)} defaultProps={{timings:defaultTimings,voice:false}} calculateMetadata={({props})=>({durationInFrames:totalFrames(props.timings)})}/>
</Folder>;
