import type {FC} from 'react';
import {AbsoluteFill,Sequence,useCurrentFrame} from 'remotion';
import {PanemDocumentary} from './PanemDocumentary';
import {PanemV8Pilot} from './PanemV8Pilot';
import {PanemV8Economy,economyDuration} from './PanemV8Economy';
import economy from './v8-economy-plan.json';
import teselas from './v8-pilot-cues.json';
// This remains a revision; base retains the original full audio and timings.
// Replacement shots must be silent to avoid duplicated speech.
export const PanemV8Assembly:FC<{photography:boolean;finish:boolean;hideVisuals?:boolean}>=({photography,finish,hideVisuals=false})=>{
 const frame=useCurrentFrame(),covered=[economy,teselas].some(s=>frame>=s.from&&frame<s.from+s.duration);
 return <AbsoluteFill>
 <PanemDocumentary preview score={false} native cinematic localReferences={false} hideVisuals={hideVisuals||covered}/>
 {!hideVisuals&&<Sequence name="V8 · Economía" from={economy.from} durationInFrames={economyDuration}><PanemV8Economy photography={photography} finish={finish} voice={false}/></Sequence>}
 {!hideVisuals&&<Sequence name="V8 · Teselas" from={teselas.from} durationInFrames={teselas.duration}><PanemV8Pilot sound={false} photography={photography} finish={finish} voice={false}/></Sequence>}
</AbsoluteFill>;
};
