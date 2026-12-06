import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {PanemHybridOpening} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemHybridOpening';

import {PanemOrigin, originDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemOrigin';

import {PanemDocumentary, documentaryDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemDocumentary';

export const RemotionRoot: FC = () => (
  <Folder name="Axl-Rivera">
    <Composition id="ARPanemApertura" component={PanemHybridOpening} durationInFrames={960} fps={30} width={1080} height={1920} defaultProps={{narration:true,captions:true}}/>
    <Composition id="ARPanemOrigen" component={PanemOrigin} durationInFrames={originDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemDocumental" component={PanemDocumentary} durationInFrames={documentaryDuration} fps={30} width={1080} height={1920} defaultProps={{preview:true,score:true}}/>
  </Folder>
);
