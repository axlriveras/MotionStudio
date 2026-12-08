import {useMemo} from 'react';
import * as THREE from 'three';
import {minerTravel,cycleSeconds,type V3} from './panem-v9-gait';

const rng=(n:number)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
function loft(rings:[number,number,number][],segments=24){
 const v:number[]=[],uv:number[]=[],idx:number[]=[];
 for(let k=0;k<rings.length;k++){const [y,rx,rz]=rings[k];for(let i=0;i<=segments;i++){const a=i/segments*2*Math.PI;v.push(Math.cos(a)*rx,y,Math.sin(a)*rz);uv.push(i/segments,y);}}
 for(let k=0;k<rings.length-1;k++)for(let i=0;i<segments;i++){const a=k*(segments+1)+i,b=a+segments+1;idx.push(a,b,a+1,b,b+1,a+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function useWorkerKit(variant:number){
 return useMemo(()=>{
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d')!,r=rng(700+variant);
  ctx.fillStyle='#aaa79a';ctx.fillRect(0,0,256,256);
  for(let y=0;y<256;y+=3){ctx.fillStyle=y%2?'rgba(8,12,15,.13)':'rgba(244,236,215,.08)';ctx.fillRect(0,y,256,1);}
  for(let x=0;x<256;x+=4){ctx.fillStyle='rgba(16,21,21,.08)';ctx.fillRect(x,0,1,256);}
  for(let i=0;i<5000;i++){ctx.fillStyle=i%3?'rgba(16,18,17,.14)':'rgba(233,223,199,.12)';ctx.fillRect(r()*256,r()*256,1+r()*3,1+r()*4);}
  for(let i=0;i<37;i++){const x=r()*256,y=r()*256,rad=6+r()*18,g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(16,18,19,.25)');g.addColorStop(1,'rgba(16,18,19,0)');ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,2*rad,2*rad);}
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  const cloth=(color:string)=>new THREE.MeshStandardMaterial({color,map:tex,bumpMap:tex,bumpScale:.008,roughness:.98,side:THREE.DoubleSide});
  const solid=(color:string,roughness=.84,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,side:THREE.DoubleSide});
  const torso=loft([[0,.136,.10],[.08,.153,.112],[.25,.168,.123],[.53,.178,.116],[.78,.194,.112],[.91,.178,.099],[1,.101,.077]],28);
  const upperLeg=loft([[0,.096,.092],[.13,.098,.094],[.36,.084,.082],[.75,.065,.067],[1,.058,.061]],20);
  const lowerLeg=loft([[0,.060,.062],[.24,.072,.068],[.51,.068,.064],[.83,.050,.054],[1,.044,.048]],20);
  const upperArm=loft([[0,.069,.071],[.20,.077,.073],[.65,.052,.057],[1,.047,.048]],20);
  const lowerArm=loft([[0,.049,.049],[.25,.052,.051],[.65,.039,.041],[1,.033,.036]],20);
  const helmet=new THREE.LatheGeometry([new THREE.Vector2(0,.13),new THREE.Vector2(.062,.117),new THREE.Vector2(.105,.077),new THREE.Vector2(.121,.029),new THREE.Vector2(.124,0),new THREE.Vector2(.117,-.018),new THREE.Vector2(.103,-.018)],32);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const sx=shadowCanvas.getContext('2d')!,g=sx.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(0,0,0,.48)');g.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=g;sx.fillRect(0,0,64,64);
  return {torso,upperLeg,lowerLeg,upperArm,lowerArm,helmet,coat:cloth(variant?'#555e5c':'#515d5d'),trousers:cloth(variant?'#434940':'#424849'),seam:cloth('#303b3b'),strap:cloth('#35382f'),boot:solid('#252927'),skin:solid('#967e66'),helmetMat:solid(variant?'#80735a':'#958770',.70,.12),glove:cloth('#383a33'),lamp: new THREE.MeshStandardMaterial({color:'#d6c6a1',emissive:'#f4ce87',emissiveIntensity:.85,roughness:.5}),shadow:new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false})};
 },[variant]);
}
type Kit=ReturnType<typeof useWorkerKit>;
function Segment({a,b,g,m}:{a:V3;b:V3;g:THREE.BufferGeometry;m:THREE.Material}){
 const delta=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=delta.length();
 const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
 return <mesh position={a} quaternion={q} scale={[1,len,1]} geometry={g} material={m} castShadow receiveShadow/>;
}
function Boots({at,kit}:{at:V3;kit:Kit}){
 return <group position={at}>
  <mesh material={kit.boot} position={[0,-.050,-.063]} scale={[.062,.050,.136]} castShadow receiveShadow><sphereGeometry args={[1,22,14]}/></mesh>
  <mesh material={kit.boot} position={[0,.045,.004]} scale={[.056,.075,.065]} castShadow receiveShadow><sphereGeometry args={[1,18,12]}/></mesh>
  <mesh material={kit.seam} position={[0,-.093,-.061]}><boxGeometry args={[.122,.029,.247]}/></mesh>
 </group>;
}
// Anonymous worker, viewed from behind. Articulated clothing meshes, not a scan or actor likeness.
export function PanemV9Worker({frame,x,startZ,speed=.72,phase=0,variant=0,scale=1}:{frame:number;x:number;startZ:number;speed?:number;phase?:number;variant?:number;scale?:number}){
 const k=useWorkerKit(variant),p=minerTravel(frame,speed,phase,startZ),t=2*Math.PI*(p.seconds/cycleSeconds+phase),bob=p.legs[0].hip[1]-.884;
 const chestY=.90+bob;
 return <group position={[x,.015,p.z]} scale={scale}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.002,0]} material={k.shadow}><planeGeometry args={[.78,.87]}/></mesh>
  {p.legs.map((leg,i)=><group key={i}>
   <Segment a={leg.hip} b={leg.knee} g={k.upperLeg} m={k.trousers}/>
   <mesh position={leg.knee} material={k.trousers} scale={[.067,.069,.064]} castShadow><sphereGeometry args={[1,16,12]}/></mesh>
   <Segment a={leg.knee} b={leg.ankle} g={k.lowerLeg} m={k.trousers}/>
   <Boots at={leg.ankle} kit={k}/>
  </group>)}
  <mesh position={[0,chestY-.036,0]} material={k.trousers} scale={[.157,.115,.113]} castShadow><sphereGeometry args={[1,24,16]}/></mesh>
  <group position={[0,chestY,0]} rotation={[.035,Math.sin(t)*.025,Math.sin(t)*.017]}>
   <mesh geometry={k.torso} material={k.coat} scale={[1,.54,1]} castShadow receiveShadow/>
   <mesh position={[0,.061,.004]} material={k.seam}><boxGeometry args={[.29,.035,.205]}/></mesh>
   {[-1,1].map(side=><group key={side}>
     <mesh position={[side*.091,.285,.123]} material={k.strap} rotation={[0,0,side*.13]}><boxGeometry args={[.035,.42,.016]}/></mesh>
     <mesh position={[side*.094,.095,.105]} material={k.seam}><boxGeometry args={[.102,.104,.030]}/></mesh>
     <mesh position={[side*.125,.35,.122]} material={k.seam}><boxGeometry args={[.091,.012,.018]}/></mesh>
   </group>)}
   <mesh position={[0,.305,.132]} material={k.strap} scale={[.129,.181,.053]} castShadow receiveShadow><sphereGeometry args={[1,20,14]}/></mesh>
   <mesh position={[0,.46,.14]} material={k.seam}><boxGeometry args={[.22,.026,.076]}/></mesh>
   <mesh position={[0,.568,0]} material={k.skin}><cylinderGeometry args={[.048,.062,.10,16]}/></mesh>
   <group position={[0,.669,-.007]} rotation={[.045,Math.sin(t*.5)*.05,0]}>
    <mesh material={k.skin} scale={[.087,.119,.091]} castShadow receiveShadow><sphereGeometry args={[1,28,20]}/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*.085,-.01,.01]} material={k.skin} scale={[.017,.033,.020]}><sphereGeometry args={[1,12,10]}/></mesh>)}
    <mesh position={[0,.062,0]} geometry={k.helmet} material={k.helmetMat} castShadow receiveShadow/>
    <mesh position={[0,.044,-.023]} material={k.helmetMat} scale={[.139,.014,.16]} castShadow><sphereGeometry args={[1,28,12]}/></mesh>
    <mesh position={[0,.097,-.118]} material={k.strap}><boxGeometry args={[.082,.056,.049]}/></mesh>
    <mesh position={[0,.097,-.144]} material={k.lamp}><circleGeometry args={[.029,20]}/></mesh>
   </group>
  </group>
  {([-1,1] as const).map(side=>{
    const swing=side*.17*Math.sin(t),a:V3=[side*.197,chestY+.425,0],b:V3=[side*.225,chestY+.18,swing],c:V3=[side*.211,chestY-.06,swing*.78-.055];
    return <group key={side}>
     <mesh position={a} material={k.coat} scale={[.082,.085,.078]} castShadow><sphereGeometry args={[1,20,14]}/></mesh>
     <Segment a={a} b={b} g={k.upperArm} m={k.coat}/>
     <mesh position={b} material={k.coat} scale={[.049,.053,.050]} castShadow><sphereGeometry args={[1,16,12]}/></mesh>
     <Segment a={b} b={c} g={k.lowerArm} m={k.coat}/>
     <mesh position={c} material={k.glove} scale={[.034,.061,.038]} rotation={[.17,0,side*.08]} castShadow receiveShadow><sphereGeometry args={[1,18,14]}/></mesh>
    </group>;
  })}
 </group>;
}
