import type {FC,ReactNode} from 'react';
import {Easing,interpolate} from 'remotion';

// Motion language: calm, weighted, no elastic overshoot. All poses are sampled
// from absolute composition time; no timers, physics state or random callbacks.
const curve=Easing.bezier(.42,0,.22,1);
type Point=readonly[number,number];
type Key=readonly[number,number];
export type Role='speaker'|'listener'|'portrait'|'editor';
export const sample=(t:number,keys:readonly Key[])=>interpolate(t,keys.map(k=>k[0]),keys.map(k=>k[1]),{easing:curve,extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export const arc=(t:number,start:number,end:number)=>Math.sin(Math.PI*Math.max(0,Math.min(1,(t-start)/(end-start))));
const radians=(degrees:number)=>degrees*Math.PI/180;
export type BodyPose={head:number;lean:number;breath:number;raise:number;wrist:number;shift:number;shoulder:number};
export function bodyPose(seconds:number,role:Role,phase=0):BodyPose{
 const t=Math.max(0,seconds),breath=Math.sin((t+phase)*2.5)*1.3;
 if(role==='speaker'){
  const raise=sample(t,[[0,0],[.55,0],[.78,-.07],[1.50,.92],[2.30,.68],[2.75,1],[3.22,.58],[4.12,0],[6,0]]);
  return {head:sample(t,[[0,-4],[.6,-4],[1.25,6],[2.4,3],[3.2,7],[4.5,-2]]),lean:sample(t,[[0,-1],[.6,-2],[1.6,2],[3.4,1],[4.5,0]]),breath,raise,wrist:sample(t,[[0,0],[1.5,7],[2.1,-8],[2.7,8],[3.2,-2],[4.2,0]]),shift:sample(t,[[0,0],[1.1,-3],[2,4],[4.6,0]]),shoulder:raise*3};
 }
 if(role==='listener'){
  return {head:sample(t,[[0,1],[.9,1],[1.5,-5],[2.05,-5],[2.28,7],[2.58,-2],[3.15,4],[4.5,0]]),lean:sample(t,[[0,2],[1.4,2],[2.1,5],[3.2,1],[5,-1]]),breath,raise:sample(t,[[0,0],[2.65,0],[3.15,.38],[3.9,.38],[4.6,0]]),wrist:-5,shift:sample(t,[[0,0],[2,5],[4.6,1]]),shoulder:0};
 }
 if(role==='editor'){
  return {head:sample(t,[[0,-8],[.45,-8],[1.1,2],[2.3,2],[2.9,10],[3.7,0],[5.9,-4]]),lean:sample(t,[[0,-2],[.7,1],[1.7,0],[3.1,2],[4,0]]),breath,raise:sample(t,[[0,0],[.7,0],[.9,-.05],[1.65,.85],[3.8,.85],[4.7,.25],[5.7,.25]]),wrist:sample(t,[[0,0],[1.55,4],[2.3,0],[2.65,-12],[3.05,4],[4.2,0]]),shift:sample(t,[[0,0],[.7,-3],[1.7,3],[4.7,0]]),shoulder:2};
 }
 // Real people are symbolized as editorial portraits, not reenacted behavior.
 return {head:sample(t+phase*.4,[[0,-2],[.75,-2],[1.7,2],[4.5,2],[5.7,-1],[8,-1]]),lean:0,breath,raise:0,wrist:0,shift:Math.sin((t+phase)*.75)*1.1,shoulder:0};
}
const segment=(a:Point,b:Point,w1:number,w2:number)=>{const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,px=-dy/n,py=dx/n;return 'M'+(a[0]+px*w1)+' '+(a[1]+py*w1)+'L'+(b[0]+px*w2)+' '+(b[1]+py*w2)+'Q'+(b[0]+dx/n*w2*.35)+' '+(b[1]+dy/n*w2*.35)+' '+(b[0]-px*w2)+' '+(b[1]-py*w2)+'L'+(a[0]-px*w1)+' '+(a[1]-py*w1)+'Z';};
export const Arm:FC<{side:1|-1;pose:BodyPose;fill:string;active?:boolean;skin?:string;children?:ReactNode}>=({side,pose,fill,active=false,skin='#81745c',children})=>{
 const q=active?pose.raise:0;
 const shoulder:Point=[side*86,121-pose.shoulder];
 // Forward kinematics: arc movement with constant upper/forearm length.
 const upper=radians(8+q*15),fore=radians(-5+q*132+pose.wrist*.3);
 const elbow:Point=[shoulder[0]+side*118*Math.sin(upper),shoulder[1]+118*Math.cos(upper)];
 const wrist:Point=[elbow[0]+side*106*Math.sin(fore),elbow[1]+106*Math.cos(fore)];
 const angle=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])*180/Math.PI-90;
 return <g>
  <path d={segment(shoulder,elbow,30,23)} fill={fill}/>
  <circle cx={elbow[0]} cy={elbow[1]} r="23.3" fill={fill}/>
  <path d={segment(elbow,wrist,23,15)} fill={fill}/>
  <path d={'M'+shoulder[0]+' '+shoulder[1]+'L'+elbow[0]+' '+elbow[1]+'L'+wrist[0]+' '+wrist[1]} stroke="#b1a489" strokeOpacity=".09" strokeWidth="2.3" fill="none"/>
  <g transform={'translate('+wrist[0]+' '+wrist[1]+') rotate('+(angle+pose.wrist*.6)+')'}>
   <path d="M-15 -7H15L13 5H-13Z" fill="#38413b"/>
   <path d="M-11 4Q-13 16 -9 30Q-4 40 2 37L9 31 12 14 16 11Q19 5 13 4L6 12 7 4Z" fill={skin} stroke="#d8bf91" strokeOpacity=".23" strokeWidth="1"/>
   {children}
  </g>
 </g>;
};
// A folded file moves on the wrist's own pivot, not on the whole character.
export const FileProp:FC<{turn:number}>=({turn})=><g transform={'translate(0 13) rotate('+(-18+turn*9)+')'}>
 <path d="M-21 -7H47L58 58H-14Z" fill="#756b50" stroke="#312e24" strokeWidth="1.4"/>
 <path d="M-17 -11H43L53 49H-10Z" fill="#d2c3a3"/>
 <path d="M-9 3H38M-7 12H35M-5 21H29" stroke="#8f7957" strokeWidth="1.2" opacity=".75"/>
 <path d={'M-17 -11L'+(43-34*turn)+' '+(-11-12*turn)+'L'+(53-34*turn)+' '+(49-9*turn)+'L-10 49Z'} fill="#e6d7b7" stroke="#998360" strokeWidth=".7" opacity={.25+.65*turn}/>
 </g>;

// Full-body staging uses a small two-step action with planted contact positions.
// The feet are set in world coordinates; each knee solves a two-bone IK chain.
type Leg={hip:Point;knee:Point;ankle:Point};
function knee(hip:Point,ankle:Point,upper=102,lower=105,sign=1):Point{
 const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],d=Math.max(.01,Math.min(upper+lower-.001,Math.hypot(dx,dy)));
 const a=(upper*upper-lower*lower+d*d)/(2*d),b=Math.sqrt(Math.max(0,upper*upper-a*a));
 const length=Math.hypot(dx,dy)||1,ux=dx/length,uy=dy/length;
 return [hip[0]+ux*a+sign*(-uy)*b,hip[1]+uy*a+sign*ux*b];
}
export function walkingPose(t:number){
 // A deliberate side-step with a planted leading foot, then a closing step.
 const travel=sample(t,[[0,0],[.18,0],[.92,21],[1.72,54],[2.5,54]]);
 const stride=sample(t,[[0,0],[.18,0],[.92,54],[2.5,54]]);
 const close=sample(t,[[0,0],[.92,0],[1.72,54],[2.5,54]]);
 const left:Point=[-34+close,415-12*arc(t,.92,1.72)];
 const right:Point=[34+stride,415-17*arc(t,.18,.92)];
 const dx=Math.max(Math.abs(left[0]-(travel-34)),Math.abs(right[0]-(travel+34)));
 const bob=Math.max(0,223-Math.sqrt(222.85*222.85-dx*dx));
 const baseY=192+bob;
 const hipL:Point=[travel-34,baseY],hipR:Point=[travel+34,baseY];
 const legs:Leg[]=[{hip:hipL,knee:knee(hipL,left,111,112,-1),ankle:left},{hip:hipR,knee:knee(hipR,right,111,112,-1),ankle:right}];
 return {travel,bob:-bob,legs};
}
export const WalkingLegs:FC<{seconds:number;fill:string}>=({seconds,fill})=>{
 const {legs}=walkingPose(seconds);
 return <g>{legs.map((l,i)=><g key={i}>
  <path d={segment(l.hip,l.knee,30,23)} fill={fill}/>
  <circle cx={l.knee[0]} cy={l.knee[1]} r="23.2" fill={fill}/>
  <path d={segment(l.knee,l.ankle,23,16)} fill={fill}/>
  <path d={'M'+(l.hip[0]-9)+' '+l.hip[1]+'L'+(l.knee[0]-8)+' '+l.knee[1]+'L'+(l.ankle[0]-5)+' '+l.ankle[1]} stroke="#939b8b" strokeOpacity=".13" strokeWidth="2" fill="none"/>
  <path d={'M'+(l.ankle[0]-17)+' '+(l.ankle[1]-8)+'h32l8 16q-8 6 -45 1Z'} fill="#13191a" stroke="#657067" strokeOpacity=".35"/>
 </g>)}</g>;
};
