import type {FC} from 'react';
import {Composition,Folder} from 'remotion';
import {CharacterStudioPilot,PILOT_FRAMES} from './brands/axl-rivera/projects/character-studio-pilot/CharacterStudioPilot';

export const RemotionRoot: FC = () => (
  <Folder name="Axl Rivera">
    <Composition id="ARCharacterStudioPilot" component={CharacterStudioPilot} defaultProps={{}} durationInFrames={PILOT_FRAMES} fps={30} width={1080} height={1920}/>
  </Folder>
);
