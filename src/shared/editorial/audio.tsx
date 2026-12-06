import {Audio} from '@remotion/media';
import {Sequence,staticFile} from 'remotion';
import {assetPath,type EditorialProject} from './schema';

export function envelope(frame:number,frames:number,fadeIn:number,fadeOut:number) {
  return Math.max(0,Math.min(1,fadeIn?frame/fadeIn:1,fadeOut?(frames-1-frame)/fadeOut:1));
}
export function AudioMix({project}:{project:EditorialProject}) {
  const voices=project.audio.filter(a=>a.role==='voice');
  const duck=(frame:number)=>{
    const ramp=Math.max(1,Math.round(project.fps*0.15));
    const amount=voices.reduce((max,v)=>Math.max(max,Math.max(0,Math.min(1,(frame-v.from+ramp)/ramp,(v.from+v.frames+ramp-frame)/ramp))),0);
    return 1-amount*(1-project.musicDuck);
  };
  return <>{project.audio.map((track,i)=><Sequence key={i} from={track.from} durationInFrames={track.frames} layout="none" name={track.role+': '+track.src}>
    <Audio src={staticFile(assetPath(project,track.src))} trimBefore={track.trimBefore} loop={track.loop}
      volume={frame=>track.volume*envelope(frame,track.frames,track.fadeIn,track.fadeOut)*(track.role==='music'?duck(track.from+frame):1)}/>
  </Sequence>)}</>;
}
