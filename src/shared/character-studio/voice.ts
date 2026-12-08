/** Local, frame-addressable mouth cues. Audio amplitude is NOT phoneme alignment. */
export type Speaker='Luma'|'Nox';
export type Viseme='rest'|'A'|'E'|'I'|'O'|'U'|'MBP'|'FV';
export type VisemeCue={from:number;end:number;shape:Viseme};
export type VoiceTrack={
  track:string;fps:number;frames:number;
  envelope:Record<Speaker,number[]>;
  /** Optional independently aligned mouth shapes, in composition frames. */
  visemes?:Partial<Record<Speaker,VisemeCue[]>>;
};
export type MouthPose={width:number;height:number};
const shapes:Record<Viseme,MouthPose>={
  rest:{width:.14,height:.024},A:{width:.14,height:.15},
  E:{width:.18,height:.077},I:{width:.20,height:.055},
  O:{width:.11,height:.13},U:{width:.075,height:.085},
  MBP:{width:.13,height:.017},FV:{width:.15,height:.041}
};
export function validateVoiceTrack(v:VoiceTrack,fps:number,frames:number){
  if(v.fps!==fps||v.frames!==frames)throw new Error('Voice track does not match composition timeline');
  if(!/^brands\/[a-z0-9-]+\/projects\/[a-z0-9-]+\/voice-local\/[a-zA-Z0-9_-]+\.wav$/.test(v.track))throw new Error('Expected a local project WAV');
  for(const who of ['Luma','Nox'] as const){
    const a=v.envelope[who];
    if(!Array.isArray(a)||a.length!==frames||a.some(n=>!Number.isFinite(n)||n<0||n>1))throw new Error('Invalid envelope for '+who);
    let end=0;
    for(const cue of v.visemes?.[who]??[]){
      if(!Number.isInteger(cue.from)||!Number.isInteger(cue.end)||cue.from<end||cue.end<=cue.from||cue.end>frames||!Object.hasOwn(shapes,cue.shape))throw new Error('Invalid aligned viseme for '+who);
      end=cue.end;
    }
  }
}
export function mouthAt(v:VoiceTrack,who:Speaker,frame:number):MouthPose{
  const level=v.envelope[who][frame]??0;
  const aligned=v.visemes?.[who]?.find(c=>frame>=c.from&&frame<c.end);
  if(aligned){
    const pose=shapes[aligned.shape];
    if(aligned.shape==='MBP'||aligned.shape==='rest')return pose;
    return {width:pose.width,height:.024+(pose.height-.024)*(.45+.55*level)};
  }
  // Deterministic amplitude-only fallback. No fabricated phoneme timestamps.
  return {width:.13+.025*level,height:.024+.115*level};
}
