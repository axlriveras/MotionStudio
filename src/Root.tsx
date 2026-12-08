import type {FC} from 'react';
import {PanemV9Logistics,logisticsDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV9Logistics';
import {PanemV9Capitol,capitolDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV9Capitol';
import {PanemV9Home,homeDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV9Home';
import {PanemV9Fence,fenceDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV9Fence';
import {PanemV9Mine,mineDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV9Mine';
import {PanemV9Assembly} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV9Assembly';
import {PanemV8Economy,economyDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV8Economy';
import {PanemV8Assembly} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV8Assembly';
import {PanemV8Pilot} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemV8Pilot';
import {Composition, Folder} from 'remotion';
import {PanemHybridOpening} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemHybridOpening';

import {PanemOrigin, originDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemOrigin';

import {PanemDocumentary, documentaryDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemDocumentary';

import {PanemCinematicReview, cinematicReviewDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemCinematicReview';

export const RemotionRoot: FC = () => (
  <Folder name="Axl-Rivera">
    <Composition id="ARPanemApertura" component={PanemHybridOpening} durationInFrames={960} fps={30} width={1080} height={1920} defaultProps={{narration:true,captions:true}}/>
    <Composition id="ARPanemOrigen" component={PanemOrigin} durationInFrames={originDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemCorte4Revision" component={PanemCinematicReview} durationInFrames={cinematicReviewDuration} fps={30} width={540} height={960}/>
    <Composition id="ARPanemV9Distribucion" component={PanemV9Logistics} durationInFrames={logisticsDuration} fps={30} width={1080} height={1920} defaultProps={{voice:true,sound:true}}/>
    <Composition id="ARPanemV9Capitolio" component={PanemV9Capitol} durationInFrames={capitolDuration} fps={30} width={1080} height={1920} defaultProps={{voice:true,sound:true}}/>
    <Composition id="ARPanemV9Vivienda" component={PanemV9Home} durationInFrames={homeDuration} fps={30} width={1080} height={1920} defaultProps={{voice:true,sound:true}}/>
    <Composition id="ARPanemV9Perimetro" component={PanemV9Fence} durationInFrames={fenceDuration} fps={30} width={1080} height={1920} defaultProps={{voice:true,sound:true}}/>
    <Composition id="ARPanemV9Mina" component={PanemV9Mine} durationInFrames={mineDuration} fps={30} width={1080} height={1920} defaultProps={{voice:true,sound:true}}/>
    <Composition id="ARPanemDocumentalV9Revision" component={PanemV9Assembly} durationInFrames={documentaryDuration} fps={30} width={1080} height={1920} defaultProps={{photography:true,finish:true}}/>
    <Composition id="ARPanemDocumentalV8Revision" component={PanemV8Assembly} durationInFrames={documentaryDuration} fps={30} width={1080} height={1920} defaultProps={{photography:true,finish:true}}/>
    <Composition id="ARPanemV8Economia" component={PanemV8Economy} durationInFrames={economyDuration} fps={30} width={1080} height={1920} defaultProps={{photography:true,finish:true}}/>
    <Composition id="ARPanemV8FX" component={PanemV8Pilot} durationInFrames={888} fps={30} width={1080} height={1920} defaultProps={{sound:true,photography:true,finish:true}}/>
    <Composition id="ARPanemV8PilotoTeselas" component={PanemV8Pilot} durationInFrames={888} fps={30} width={1080} height={1920} defaultProps={{sound:true,photography:true}}/>
    <Composition id="ARPanemDocumentalV7" component={PanemDocumentary} durationInFrames={documentaryDuration} fps={30} width={1080} height={1920} defaultProps={{preview:true,score:false,native:true,localReferences:false,cinematic:true}}/>
    <Composition id="ARPanemDocumentalV6" component={PanemDocumentary} durationInFrames={documentaryDuration} fps={30} width={1080} height={1920} defaultProps={{preview:true,score:false,native:true,localReferences:false}}/>
    <Composition id="ARPanemDocumental" component={PanemDocumentary} durationInFrames={documentaryDuration} fps={30} width={1080} height={1920} defaultProps={{preview:true,score:true}}/>
  </Folder>
);
