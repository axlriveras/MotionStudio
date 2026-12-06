import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {PanemOpening} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemOpening';

export const RemotionRoot: FC = () => (
  <Folder name="Axl-Rivera">
    <Composition id="ARPanemApertura" component={PanemOpening} durationInFrames={1050} fps={30} width={1080} height={1920} defaultProps={{narration:false,words:[]}}/>
  </Folder>
);
