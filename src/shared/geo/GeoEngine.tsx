import {useLayoutEffect,useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {Shape,Path,DoubleSide} from 'three';
import type {GeoData,Point,Polygon,Vec3} from './model';
import {cameraPose,dist,rectangle} from './model';
import {InterpretiveKiosk} from './Landmarks';
import {FacadeDetails} from './Architecture';

const blue='#2878f7';
function CameraRig({eye,target}:{eye:Vec3;target:Vec3}) {
  const {camera}=useThree();
  useLayoutEffect(()=>{
    camera.position.set(...eye);camera.lookAt(...target);camera.updateMatrixWorld();
  },[camera,eye,target]);
  return null;
}
function shapeFor(rings:Polygon){
  const shape=new Shape();
  rings.forEach((r,i)=>{
    if(r.length<3)return;
    const path=i===0?shape:new Path();
    r.forEach(([x,z],j)=>j===0?path.moveTo(x,-z):path.lineTo(x,-z));path.closePath();
    if(i>0)shape.holes.push(path);
  });
  return shape;
}
function Surface({rings,color,height=0,y=0,roofColor,realistic=false}:{rings:Polygon;color:string;height?:number;y?:number;roofColor?:string;realistic?:boolean}){
  const shape=useMemo(()=>shapeFor(rings),[rings]);
  return <mesh rotation={[-Math.PI/2,0,0]} position={[0,y,0]} castShadow={realistic&&height>0} receiveShadow={realistic}>
    {height>0?<extrudeGeometry args={[shape,{depth:height,bevelEnabled:false}]}/>:<shapeGeometry args={[shape]}/>}
    {realistic&&height>0?<><meshStandardMaterial attach="material-0" color={roofColor??'#aaa69c'} roughness={.94} side={DoubleSide}/><meshStandardMaterial attach="material-1" color={color} roughness={.89} side={DoubleSide}/></>:<meshStandardMaterial color={color} roughness={.95} side={DoubleSide}/>}
  </mesh>;
}
function Strip({points,width,color,y=.12,receiveShadow=false}:{points:Point[];width:number;color:string;y?:number;receiveShadow?:boolean}){
  return <group>{points.slice(1).map((b,i)=>{
    const a=points[i],len=dist(a,b);if(len<1e-5)return null;
    return <mesh key={i} receiveShadow={receiveShadow} position={[(a[0]+b[0])/2,y,(a[1]+b[1])/2]} rotation={[0,Math.atan2(b[0]-a[0],b[1]-a[1]),0]}>
      <boxGeometry args={[width,.06,len+.03]}/><meshStandardMaterial color={color} roughness={1}/>
    </mesh>;
  })}{points.map(([x,z],i)=><mesh key={'j'+i} position={[x,y,z]} receiveShadow={receiveShadow}><cylinderGeometry args={[width/2,width/2,.06,12]}/><meshStandardMaterial color={color} roughness={1}/></mesh>)}</group>;
}
function Tree({point}:{point:Point}){
  const [x,z]=point;
  return <group position={[x,0,z]}>
    <mesh position={[0,1.7,0]}><cylinderGeometry args={[.3,.42,3.4,6]}/><meshStandardMaterial color="#7f735b"/></mesh>
    <mesh position={[0,4.2,0]}><icosahedronGeometry args={[3.2,0]}/><meshStandardMaterial color="#83aa71" roughness={1}/></mesh>
    <mesh position={[.1,5.65,0]}><icosahedronGeometry args={[2.2,0]}/><meshStandardMaterial color="#a3c58a" roughness={1}/></mesh>
  </group>;
}
function Octagon({radius,top=radius,height,y,color}:{radius:number;top?:number;height:number;y:number;color:string}){
  return <mesh position={[0,y+height/2,0]}><cylinderGeometry args={[top,radius,height,8]}/><meshStandardMaterial color={color} roughness={.88}/></mesh>;
}
/** Original simplified kiosk, not a measured architectural model. */
function Kiosk({point}:{point:Point}){
  return <group position={[point[0],0,point[1]]}>
    <Octagon radius={11} height={1.5} y={.23} color="#d8d3c3"/>
    <Octagon radius={9.8} height={2.3} y={1.73} color="#9c4930"/>
    <Octagon radius={10.1} height={.55} y={4.03} color="#f6f1df"/>
    {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <mesh key={i} position={[8.6*Math.cos(a),7.88,8.6*Math.sin(a)]}><cylinderGeometry args={[.36,.4,6.6,8]}/><meshStandardMaterial color="#faf7ed"/></mesh>;})}
    <Octagon radius={11.4} height={.65} y={11.18} color="#f4f4ef"/>
    <Octagon radius={11.4} top={2.2} height={4.6} y={11.83} color="#d2dada"/>
    <Octagon radius={2.2} top={.2} height={2.6} y={16.43} color="#e8ecea"/>
  </group>;
}
export function GeoEngine({data,architectural=false,realistic=false}:{data:GeoData;architectural?:boolean;realistic?:boolean}){
  const frame=useCurrentFrame(),{fps,durationInFrames,width,height}=useVideoConfig();
  const pose=cameraPose(data,frame,fps,durationInFrames),{sample,t}=pose;
  const [x0,z0,x1,z1]=data.bounds;
  const span=Math.max(80,x1-x0,z1-z0);
  const facadeBuildings=useMemo(()=>realistic?data.buildings.filter(b=>!b.historic&&!['church','chapel','cathedral','temple','mosque'].includes(b.buildingType??'')&&(data.sourceType!=='osm-overture'||['residential','house','apartments','detached','terrace','semidetached_house','bungalow'].includes(b.buildingType??'')||b.buildingSubtype==='residential')):data.buildings,[data.buildings,data.sourceType,realistic]);
  const osm=data.kind==='geographic'&&data.attribution.includes('OpenStreetMap');
  const official=data.kind==='geographic'&&data.sourceType==='inegi-blocks-roads';
  const merged=data.sourceType==='osm-overture';
  const snapshot=data.sourceType==='osm-snapshot'||merged;
  return <AbsoluteFill style={{background:'#e7ebe6',fontFamily:'Arial, sans-serif',color:'#1b2c2d'}}>
    <ThreeCanvas shadows={realistic} width={width} height={height} camera={{position:pose.eye,fov:39,near:.5,far:30000}} gl={{antialias:true}} style={{background:'#e7ebe6'}}>
      <CameraRig eye={pose.eye} target={pose.target}/>
      <hemisphereLight color={realistic?'#eff6ff':'#ffffff'} groundColor={realistic?'#b7aa91':'#c6ccba'} intensity={realistic ? .95 : 2.05}/>
      <directionalLight position={realistic?[-span*.45,span*.8,span*.35]:[-180,320,160]} color="#fff5dd" intensity={architectural?2.8:2.3} castShadow={realistic} shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-span*.8} shadow-camera-right={span*.8} shadow-camera-top={span*.8} shadow-camera-bottom={-span*.8} shadow-camera-near={.5} shadow-camera-far={span*3} shadow-bias={-.0001}/>
      <mesh position={[(x0+x1)/2,-.12,(z0+z1)/2]} receiveShadow={realistic}><boxGeometry args={[x1-x0,.2,z1-z0]}/><meshStandardMaterial color="#dce2d7" roughness={1}/></mesh>
      {(official||snapshot)&&data.blocks?.map((b,i)=><Surface key={'block'+i} rings={b.rings} color={snapshot?'#d2d6c9':'#c4c4b5'} y={.012} realistic={merged}/>)}
      {architectural&&!official&&data.roads.map((r,i)=><Strip key={'curb'+i} points={r.points} width={r.width+2.6} color="#d4cabb" y={.015} receiveShadow={realistic}/>)}
      {data.roads.map((r,i)=><Strip key={i} points={r.points} width={r.width} color="#bcc5c3" y={.05} receiveShadow={realistic}/>)}
      {architectural&&data.kind==='illustrative'&&<Surface rings={rectangle(data.destination[0],data.destination[1],69,69)} color="#ddd4c0" y={.13}/>}
      {data.parks.map((r,i)=><Surface key={i} rings={r} color="#a1bf87" y={.16} realistic={realistic}/>)}
      {data.buildings.map((b,i)=><Surface key={i} rings={b.rings} color={b.color} height={b.height} y={.1} roofColor={b.roofColor} realistic={realistic}/>)}
      {architectural&&<FacadeDetails buildings={facadeBuildings}/>}
      {data.trees.map((p,i)=><Tree key={i} point={p}/>)}
      {data.kind==='illustrative'&&(architectural?<InterpretiveKiosk point={data.destination}/>:<Kiosk point={data.destination}/>)}
      <Strip points={data.route} width={4.5} color="#f8fbfc" y={.28}/>
      <Strip points={data.route} width={3.2} color="#91c0f9" y={.35}/>
      <Strip points={sample.completed} width={4.3} color="#ffffff" y={.45}/>
      <Strip points={sample.completed} width={3} color={blue} y={.52}/>
      <mesh position={[sample.point[0],.8,sample.point[1]]}><cylinderGeometry args={[3.7,3.7,.55,24]}/><meshStandardMaterial color="#ffffff"/></mesh>
      <mesh position={[sample.point[0],1.2,sample.point[1]]}><cylinderGeometry args={[2.6,2.6,.3,24]}/><meshStandardMaterial color={blue}/></mesh>
    </ThreeCanvas>
    <div style={{position:'absolute',left:36,right:36,top:72,padding:'30px 34px',background:'#fafcf9',borderRadius:36}}>
      <div style={{fontSize:24,fontWeight:700,letterSpacing:2,color:'#476365'}}>GEOENGINE / MOTIONSTUDIO</div>
      <div style={{fontSize:62,fontWeight:800,marginTop:12}}>{data.name}</div>
      <div style={{fontSize:24,letterSpacing:3,color:'#4f6763',marginTop:6}}>{data.kind==='illustrative'?'NAYARIT · MÉXICO':merged?'OSM + OVERTURE · VOLUMETRÍA APROXIMADA':snapshot?'CARTOGRAFÍA OSM · COBERTURA PARCIAL':official?'MANZANAS Y VIALIDADES · SIN EDIFICIOS':osm?'CARTOGRAFÍA OSM · ARQUITECTURA ESTIMADA':'CARTOGRAFÍA LOCAL · ARQUITECTURA ESTIMADA'}</div>
    </div>
    <div style={{position:'absolute',left:36,right:36,top:342,padding:'16px 25px',background:'#213334',color:'white',borderRadius:18,fontSize:24,fontWeight:700}}>{data.attribution}{data.kind==='geographic'&&<div style={{fontSize:19,marginTop:6}}>{merged?`${data.buildings.length} huellas · ${data.buildingCoverage?.reportedHeight??0} con altura de fuente · fachadas estimadas`:snapshot?'101 tramos de origen · 1 huella · altura y anchos estimados':official?'Ejes reales · anchura estimada · sin huellas de edificios':<>{osm?'openstreetmap.org/copyright · ':''}Modelo volumétrico aproximado</>}</div>}</div>
    <div style={{position:'absolute',left:36,right:36,bottom:78,padding:34,background:'#fafcf9',borderRadius:38}}>
      <div style={{fontSize:44,fontWeight:800}}>{t<5?'Vista aérea':t<19?(snapshot?'Hidalgo → Allende':data.kind==='illustrative'?'Recorrido simulado':'Tramo cartográfico'):data.kind==='illustrative'?'Plaza Principal':data.destinationLabel??'Punto final'}</div>
      <div style={{fontSize:29,marginTop:12,color:'#4b6462'}}>{t<5?'Exploración del entorno':t<19?(data.kind==='illustrative'?'Cámara siguiendo el trazado':'Geometría real · no es una indicación vial'):data.kind==='illustrative'?'Hidalgo y Allende · Centro':'No es una ruta de navegación verificada'}</div>
      <div style={{marginTop:40,height:12,borderRadius:8,background:'#dee7e6',overflow:'hidden'}}><div style={{width:(t/25*100)+'%',height:'100%',background:blue}}/></div>
      <div style={{marginTop:22,fontSize:21,color:'#4f6763',display:'flex',justifyContent:'space-between'}}><span>{snapshot?'FONDO INFERIDO · NO CATASTRO':'VISUALIZACIÓN EXPERIMENTAL'}</span><span>{Math.floor(t).toString().padStart(2,'0')} / 25 s</span></div>
    </div>
  </AbsoluteFill>;
}
