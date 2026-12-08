import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {MotionBiblePilot} from './brands/axl-rivera/projects/motionstudio-showcase/MotionBiblePilot';
import {MotionStudioShowcase} from './brands/axl-rivera/projects/motionstudio-showcase/MotionStudioShowcase';

export const RemotionRoot: FC = () => (
  <Folder name="Axl Rivera">
    <Composition id="AxlRiveraMotionBiblePilot" component={MotionBiblePilot} width={1080} height={1920} fps={30} durationInFrames={150}/>
    <Composition id="AxlRiveraMotionStudioShowcase" component={MotionStudioShowcase} defaultProps={{native3D:true}} width={1080} height={1920} fps={30} durationInFrames={900}/>
  </Folder>
);
