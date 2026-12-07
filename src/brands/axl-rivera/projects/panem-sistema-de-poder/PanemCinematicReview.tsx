import type {FC} from 'react';
import {AbsoluteFill, Sequence, staticFile, getStaticFiles} from 'remotion';
import {Video, Audio} from '@remotion/media';
import cues from './cinematic-review-v4-cues.json';

export const cinematicReviewDuration = cues.frames;

export const PanemCinematicReview: FC = () => {
  const available = new Set(getStaticFiles().map(file => file.name));
  const asset = (name: string) => name.replace(/^public\//, '');
  const missing = [...cues.clips.map(clip => clip.file), cues.audio.file].filter(file => !available.has(asset(file)));
  if (missing.length) {
    return <AbsoluteFill style={{backgroundColor:'#141413',color:'#f2ead6',justifyContent:'center',padding:50,fontFamily:'Arial',gap:24}}>
      <h2 style={{fontSize:42}}>Cuarto corte de revisión</h2>
      <div style={{fontSize:24}}>Faltan {missing.length} recursos locales. Importa el ZIP verificado antes de renderizar.</div>
      <div style={{fontSize:20,overflowWrap:'anywhere'}}>node scripts/panem-cinematic-review.mjs import Panem-cuarto-corte-remotion.zip</div>
    </AbsoluteFill>;
  }
  return <AbsoluteFill style={{backgroundColor:'#141413'}}>
    {cues.clips.map(clip => <Sequence key={clip.id} name={clip.id} from={clip.from} durationInFrames={clip.frames}>
      <Video src={staticFile(asset(clip.file))} muted style={{width:'100%',height:'100%',objectFit:'contain'}}/>
    </Sequence>)}
    <Audio src={staticFile(asset(cues.audio.file))}/>
  </AbsoluteFill>;
};
