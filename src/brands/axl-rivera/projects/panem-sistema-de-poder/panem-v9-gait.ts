export type V3=[number,number,number];
export const cycleSeconds=1.18,stance=.63,legLength=.43;
const fract=(n:number)=>n-Math.floor(n);
const smooth=(x:number)=>x*x*(3-2*x);
export function legPose(seconds:number,speed:number,side:-1|1,phaseOffset=0){
 const phase=fract(seconds/cycleSeconds+phaseOffset+(side===1?.5:0)),stride=speed*cycleSeconds*stance;
 const swing=phase>=stance,u=swing?(phase-stance)/(1-stance):0;
 const footZ=swing?stride*(.5-smooth(u)):stride*(phase/stance-.5);
 const lift=swing?.105*Math.sin(Math.PI*u)**2:0;
 const hip:V3=[side*.104,.884+.014*Math.cos(4*Math.PI*(seconds/cycleSeconds+phaseOffset)),0];
 const ankle:V3=[side*.115,.108+lift,footZ];
 const dy=ankle[1]-hip[1],dz=ankle[2]-hip[2],d=Math.hypot(dy,dz);
 const h=Math.sqrt(Math.max(0,legLength**2-d*d/4));
 const knee:V3=[(hip[0]+ankle[0])/2,(hip[1]+ankle[1])/2-dz/d*h,(hip[2]+ankle[2])/2+dy/d*h];
 return {phase,swing,hip,knee,ankle};
}
export function minerTravel(frame:number,speed=.72,phaseOffset=0,startZ=-4.2){const seconds=frame/30;return {seconds,z:startZ-speed*seconds,legs:[legPose(seconds,speed,-1,phaseOffset),legPose(seconds,speed,1,phaseOffset)]};}
