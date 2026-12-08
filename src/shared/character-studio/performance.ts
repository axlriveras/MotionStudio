/** Frame-addressable acting curves. No state accumulates across frames. */
export type Key = readonly [frame:number,value:number];
export function keys(frame:number, poses:readonly Key[]):number {
  if(poses.length===0)return 0;
  if(frame<=poses[0][0])return poses[0][1];
  for(let i=1;i<poses.length;i++){
    const [end,b]=poses[i], [start,a]=poses[i-1];
    if(frame===end)return b;
    if(frame<end){
      const t=Math.max(0,Math.min(1,(frame-start)/Math.max(1,end-start)));
      const e=t*t*(3-2*t);
      return a+(b-a)*e;
    }
  }
  return poses[poses.length-1][1];
}
/** One purposeful hand accent, with wind-up and a small follow-through. */
export function accent(frame:number,start:number,amplitude=1):number {
  return amplitude*keys(frame,[[start,0],[start+3,-.16],[start+8,1],[start+13,.78],[start+17,.86],[start+24,0]]);
}
/** Ballistic jump: both endpoints at desk height; no glide after contact. */
export function jump(frame:number,start:number,end:number):number {
  if(frame<=start||frame>=end)return 0;
  const t=(frame-start)/(end-start);
  return 4*t*(1-t);
}
export function landingStretch(frame:number,start:number,end:number):number {
  return keys(frame,[[start-5,0],[start-2,-.11],[start+3,.14],[end-3,.04],[end,-.14],[end+4,.045],[end+9,0]]);
}
