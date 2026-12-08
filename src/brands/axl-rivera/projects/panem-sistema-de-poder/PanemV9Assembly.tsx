import type {FC} from 'react';
import {AbsoluteFill,Sequence,useCurrentFrame} from 'remotion';
import {PanemV8Assembly} from './PanemV8Assembly';
import {PanemV9Mine,mineDuration} from './PanemV9Mine';
import mine from './v9-mine-plan.json';
import {PanemV9Fence,fenceDuration} from './PanemV9Fence';
import fence from './v9-fence-plan.json';
import {PanemV9Home,homeDuration} from './PanemV9Home';
import home from './v9-home-plan.json';
import {PanemV9Capitol,capitolDuration} from './PanemV9Capitol';
import capitol from './v9-capitol-plan.json';
import {PanemV9Logistics,logisticsDuration} from './PanemV9Logistics';
import logistics from './v9-logistics-plan.json';
export const PanemV9Assembly:FC<{photography:boolean;finish:boolean}>=({photography,finish})=>{
 const f=useCurrentFrame(),covered=[mine,fence,home,capitol,logistics].some(s=>f>=s.globalFrom&&f<s.globalFrom+s.duration);
 return <AbsoluteFill>
 <PanemV8Assembly photography={photography} finish={finish} hideVisuals={covered}/>
 <Sequence name="V9 · Distrito 12 / mina" from={mine.globalFrom} durationInFrames={mineDuration}><PanemV9Mine voice={false} sound={true}/></Sequence>
 <Sequence name="V9 · Distrito 12 / perímetro" from={fence.globalFrom} durationInFrames={fenceDuration}><PanemV9Fence voice={false} sound={true}/></Sequence>
 <Sequence name="V9 · Distrito 12 / vivienda" from={home.globalFrom} durationInFrames={homeDuration}><PanemV9Home voice={false} sound={true}/></Sequence>
 <Sequence name="V9 · Capitolio / banquete" from={capitol.globalFrom} durationInFrames={capitolDuration}><PanemV9Capitol voice={false} sound={true}/></Sequence>
 <Sequence name="V9 · Economía / distribución" from={logistics.globalFrom} durationInFrames={logisticsDuration}><PanemV9Logistics voice={false} sound={true}/></Sequence>
</AbsoluteFill>;
};
