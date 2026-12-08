import {Quaternion,Vector3} from 'three';
import type {Point,Vec3} from './model';

const stone='#d9cbb2',iron='#f6f5ed',rust='#984d37',roof='#b9c5c7',dark='#48524f';
const oct=(i:number,r:number,y:number):Vec3=>[Math.sin((i-.5)*Math.PI/4)*r,y,Math.cos((i-.5)*Math.PI/4)*r];
const mix=(a:Vec3,b:Vec3,t:number):Vec3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function Box({at,size,color}:{at:Vec3;size:Vec3;color:string}){
  return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.88}/></mesh>;
}
function Ring({low,high=low,h,y,color}:{low:number;high?:number;h:number;y:number;color:string}){
  return <mesh position={[0,y+h/2,0]} rotation={[0,Math.PI/8,0]}><cylinderGeometry args={[high,low,h,8]}/><meshStandardMaterial color={color} roughness={.78} metalness={color===roof?.18:0}/></mesh>;
}
function Rod({a,b,r=.075,color=iron}:{a:Vec3;b:Vec3;r?:number;color?:string}){
  const delta=new Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=delta.length();
  if(len<1e-6)return null;
  const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),delta.normalize());
  return <mesh position={mix(a,b,.5)} quaternion={q}><cylinderGeometry args={[r,r,len,6]}/><meshStandardMaterial color={color} roughness={.65}/></mesh>;
}
/** Visual interpretation of the historic kiosk from photographic references; NOT a measured survey.
 * Placed only in illustrative mode. Never use this model to infer an OSM landmark or footprint. */
export function InterpretiveKiosk({point}:{point:Point}){
  const tiers:[[number,number,number,number],...Array<[number,number,number,number]>]=[
    [11.5,10.8,11.1,.27],[10.8,7,11.37,1],[7,4.2,12.37,1.05],[4.2,2.5,13.42,1.25],[2.5,1.15,14.67,1.45],[1.15,.2,16.12,.85]
  ];
  return <group position={[point[0],0,point[1]]}>
    <Ring low={10.8} h={.55} y={.23} color="#b1a48c"/>
    <Ring low={10.35} high={10.1} h={.48} y={.78} color={stone}/>
    <Ring low={9.8} h={2.35} y={1.26} color={rust}/>
    <Ring low={10.05} h={.23} y={3.61} color={stone}/>
    <Ring low={10.22} h={.36} y={3.84} color="#cec8b5"/>
    {Array.from({length:8},(_,i)=>{
      const a=oct(i,9.02,4.2),b=oct(i+1,9.02,4.2);
      const post=oct(i,9,4.2);
      const at=(y:number):Vec3=>[post[0],y,post[2]];
      return <group key={i}>
        <Rod a={at(4.2)} b={at(4.6)} r={.28} color={stone}/>
        <Rod a={at(4.5)} b={at(10.55)} r={.16}/>
        <Rod a={at(10.34)} b={at(10.72)} r={.34}/>
        {i!==0&&<>
          {[4.35,5.28].map(y=><Rod key={y} a={oct(i,9.35,y)} b={oct(i+1,9.35,y)} r={.09}/>)}
          {Array.from({length:11},(_,j)=>{const p=mix(oct(i,9.35,4.35),oct(i+1,9.35,4.35),(j+1)/12);return <Rod key={j} a={p} b={[p[0],5.28,p[2]]} r={.045}/>;})}
        </>}
        {/* Shallow decorative arch under the eave, built of short deterministic segments. */}
        {Array.from({length:12},(_,j)=>{
          const t=j/12,u=(j+1)/12,p=mix(a,b,t),q=mix(a,b,u);
          return <Rod key={j} a={[p[0],9.18+1.08*Math.sin(Math.PI*t),p[2]]} b={[q[0],9.18+1.08*Math.sin(Math.PI*u),q[2]]} r={.09}/>;
        })}
        <Rod a={oct(i,9.9,10.7)} b={oct(i+1,9.9,10.7)} r={.14}/>
      </group>;
    })}
    {Array.from({length:12},(_,i)=>{const h=4.2-i*.33;return <Box key={i} at={[0,h/2,9.2+i*.50]} size={[4.2,h,.52]} color={stone}/>;})}
    {[-2.12,2.12].map(x=><Rod key={x} a={[x,5.15,9.1]} b={[x,1.0,15.1]} r={.07}/>)}
    <Ring low={11.4} h={.36} y={10.74} color={iron}/>
    {tiers.map(([low,high,y,h])=><Ring key={y} low={low} high={high} h={h} y={y} color={roof}/>)}
    <Rod a={[0,16.96,0]} b={[0,18.03,0]} r={.08} color={dark}/>
    {[[ -17,0],[17,0],[0,-17],[0,21],[-29,-29],[29,-29],[-29,29],[29,29]].map(([x,z],i)=><group key={i} position={[x,0,z]}>
      <Rod a={[0,.2,0]} b={[0,5.5,0]} r={.15} color={dark}/>
      <Box at={[0,5.68,0]} size={[.7,.7,.7]} color="#e5d3a0"/>
      <Box at={[0,6.1,0]} size={[.88,.15,.88]} color={dark}/>
    </group>)}
    {[[-20,0],[20,0],[0,-21],[0,21]].map(([x,z],i)=><group key={i} position={[x,0,z]}>
      <Box at={[0,1,0]} size={[3.8,.18,.72]} color="#986b47"/>
      <Box at={[0,1.53,-.31]} size={[3.8,.66,.14]} color="#986b47"/>
      <Box at={[-1.42,.55,0]} size={[.16,.95,.60]} color={dark}/>
      <Box at={[1.42,.55,0]} size={[.16,.95,.60]} color={dark}/>
    </group>)}
  </group>;
}
