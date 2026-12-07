import type {FC} from 'react';
import {AbsoluteFill,Sequence} from 'remotion';
import {PanemV8Assembly} from './PanemV8Assembly';
import {PanemV9Mine,mineDuration} from './PanemV9Mine';
import mine from './v9-mine-plan.json';
export const PanemV9Assembly:FC<{photography:boolean;finish:boolean}>=({photography,finish})=><AbsoluteFill>
 <PanemV8Assembly photography={photography} finish={finish}/>
 <Sequence name="V9 · Distrito 12 / mina" from={mine.globalFrom} durationInFrames={mineDuration}><PanemV9Mine voice={false} sound={true}/></Sequence>
</AbsoluteFill>;
