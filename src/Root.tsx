import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {PanemOpening} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemOpening';

export const RemotionRoot: FC = () => (
  <Folder name="Axl-Rivera">
    <Composition id="ARPanemApertura" component={PanemOpening} durationInFrames={960} fps={30} width={1080} height={1920} defaultProps={{narration:false,words:[],cuts:[116,336,686],resourceCues:[101,137,158],thesisCues:[96,127,168]}}/>
  </Folder>
);
