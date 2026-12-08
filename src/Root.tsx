import type {FC} from 'react';
import {PanemEditorialOrigenA,PanemEditorialRevision,editorialOrigenADuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemEditorialOrigenA';
import {PanemEditorialOrigenB,PanemEditorialRevisionB,editorialOrigenBDuration,editorialRevisionBDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemEditorialOrigenB';
import {PanemEditorialOrigenC,PanemEditorialRevisionC,editorialOrigenCDuration,editorialRevisionCDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemEditorialOrigenC';
import {PanemEditorialEconomiaA,PanemEditorialRevisionEconomiaA,editorialEconomiaADuration,editorialRevisionEconomiaADuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemEditorialEconomiaA';
import {PanemEditorialEconomiaB,PanemEditorialRevisionEconomiaB,editorialEconomiaBDuration,editorialRevisionEconomiaBDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemEditorialEconomiaB';
import {PanemEditorialEconomiaC,PanemEditorialRevisionEconomiaC,editorialEconomiaCDuration,editorialRevisionEconomiaCDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemEditorialEconomiaC';
import {PanemEditorialFragmentacionA,PanemEditorialRevisionFragmentacionA,editorialFragmentacionADuration,editorialRevisionFragmentacionADuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemEditorialFragmentacionA';
import {Composition, Folder} from 'remotion';
import {PanemHybridOpening} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemHybridOpening';

import {PanemOrigin, originDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemOrigin';

import {PanemDocumentary, documentaryDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemDocumentary';

import {PanemCinematicReview, cinematicReviewDuration} from './brands/axl-rivera/projects/panem-sistema-de-poder/PanemCinematicReview';

export const RemotionRoot: FC = () => (
  <Folder name="Axl-Rivera">
    <Composition id="ARPanemApertura" component={PanemHybridOpening} durationInFrames={960} fps={30} width={1080} height={1920} defaultProps={{narration:true,captions:true}}/>
    <Composition id="ARPanemEditorialParte02A" component={PanemEditorialOrigenA} durationInFrames={editorialOrigenADuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialParte02B" component={PanemEditorialOrigenB} durationInFrames={editorialOrigenBDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialParte02C" component={PanemEditorialOrigenC} durationInFrames={editorialOrigenCDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialParte03A" component={PanemEditorialEconomiaA} durationInFrames={editorialEconomiaADuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialParte03B" component={PanemEditorialEconomiaB} durationInFrames={editorialEconomiaBDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialParte03C" component={PanemEditorialEconomiaC} durationInFrames={editorialEconomiaCDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialParte04A" component={PanemEditorialFragmentacionA} durationInFrames={editorialFragmentacionADuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialRevision04A" component={PanemEditorialRevisionFragmentacionA} durationInFrames={editorialRevisionFragmentacionADuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialRevision03C" component={PanemEditorialRevisionEconomiaC} durationInFrames={editorialRevisionEconomiaCDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialRevision03B" component={PanemEditorialRevisionEconomiaB} durationInFrames={editorialRevisionEconomiaBDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialRevision03A" component={PanemEditorialRevisionEconomiaA} durationInFrames={editorialRevisionEconomiaADuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialRevisionC" component={PanemEditorialRevisionC} durationInFrames={editorialRevisionCDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialRevisionB" component={PanemEditorialRevisionB} durationInFrames={editorialRevisionBDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemEditorialRevision" component={PanemEditorialRevision} durationInFrames={960+editorialOrigenADuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemOrigen" component={PanemOrigin} durationInFrames={originDuration} fps={30} width={1080} height={1920}/>
    <Composition id="ARPanemCorte4Revision" component={PanemCinematicReview} durationInFrames={cinematicReviewDuration} fps={30} width={540} height={960}/>
    <Composition id="ARPanemDocumental" component={PanemDocumentary} durationInFrames={documentaryDuration} fps={30} width={1080} height={1920} defaultProps={{preview:true,score:true}}/>
  </Folder>
);
