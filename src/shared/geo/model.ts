/** GeoEngine v0.1: local planar coordinates, metres; x east, z south. */
export type Point = [number,number];
export type Vec3 = [number,number,number];
export type Polygon = Point[][];
export type Building = {rings:Polygon;height:number;color:string;sourceId?:string;name?:string;heightSource?:string;roofShape?:string;roofColor?:string;roofColorSource?:string;colorSource?:string;buildingType?:string;historic?:string;buildingSubtype?:string;sourceFloors?:number;sourceDatasets?:string[];hasParts?:boolean;roofHeight?:number;roofMaterial?:string;facadeMaterial?:string};
export type Block = {rings:Polygon;sourceId:string};
export type Road = {points:Point[];width:number;sourceId?:string;name?:string;widthSource?:string;highway?:string};
export type GeoData = {
  kind:'illustrative'|'geographic';
  name:string;source:string;attribution:string;
  origin?:Point;destinationLabel?:string;sourceDate?:string|null;routeKind?:string;routeSource?:string;coverage?:{estimatedHeights:number;skippedRelations:number;skippedInvalid:number};
  sourceType?:'inegi-blocks-roads'|'osm-snapshot'|'osm-overture';buildingCoverage?:{inputFeatures:number;acceptedFeatures:number;addedFootprints:number;osmConflicts:number;outside:number;invalid:number;ignored:number;duplicates:number;reportedHeight:number;floorsEstimate:number;defaultHeight:number;sourceDatasets:Record<string,number>;hasParts:number;release:string|null};snapshotCoverage?:{sourceRoads:number;vertices:number;sourceBuildings:number;renderedRoadParts:number;inferredGroundAreas:number;traceMetres:number;distanceToCatalogMarker:number};blocks?:Block[];sourceCoverage?:{invalidBlocks:number;invalidRoads:number;blocks:number;roads:number};
  buildings:Building[];roads:Road[];parks:Polygon[];trees:Point[];
  route:Point[];destination:Point;bounds:[number,number,number,number];
};
export const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export const mix3=(a:Vec3,b:Vec3,t:number):Vec3=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
export const dist=(a:Point,b:Point)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

export function rectangle(x:number,z:number,w:number,d:number):Polygon{
  return [[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]];
}
export function routeMetrics(points:Point[]) {
  if(points.length<2||points.some(v=>!v.every(Number.isFinite)))throw Error('Route requires at least two finite points');
  const cumulative=[0];
  for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+dist(points[i-1],points[i]));
  const length=cumulative[cumulative.length-1];
  if(length<=0)throw Error('Route length must be positive');
  return {length,cumulative};
}
export function sampleRoute(points:Point[],progress:number) {
  const {length,cumulative}=routeMetrics(points);
  const d=clamp(progress)*length;
  let i=0;
  while(i<points.length-2&&cumulative[i+1]<=d)i++;
  while(i<points.length-2&&dist(points[i],points[i+1])===0)i++;
  const a=points[i],b=points[i+1],seg=dist(a,b);
  const t=seg>0?clamp((d-cumulative[i])/seg):0;
  const point:Point=[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  return {point,index:i,distance:d,total:length,completed:[...points.slice(0,i+1),point] as Point[]};
}

/** Local tangent approximation for small urban extents, not a routing service. */
export function projectLonLat(value:Point,origin:Point):Point {
  if(![...value,...origin].every(Number.isFinite)||Math.abs(value[0])>180||Math.abs(origin[0])>180||Math.abs(value[1])>=85||Math.abs(origin[1])>=85)throw Error('Expected longitude/latitude in degrees');
  const R=6371008.8,rad=Math.PI/180;
  const result:Point=[(value[0]-origin[0])*rad*R*Math.cos(origin[1]*rad),-(value[1]-origin[1])*rad*R];
  if(Math.hypot(...result)>10000)throw Error('GeoEngine local projection supports a radius of 10 km');
  return result;
}
export function illustrativeCity():GeoData {
  let seed=921; const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const roads:Road[]=[],buildings:Building[]=[],parks:Polygon[]=[],trees:Point[]=[];
  const palette=['#f2eee4','#f8f5eb','#e7e4d8','#ddd5c9','#edeae0'];
  for(let k=-264;k<=264;k+=88){roads.push({points:[[k,-275],[k,275]],width:12},{points:[[-275,k],[275,k]],width:12});}
  for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
    const x=i*88+44,z=j*88+44;
    if(i===0&&j===0)continue;
    for(const u of [-24,0,24])for(const v of [-24,0,24]){
      if(random()<.16){parks.push(rectangle(x+u,z+v,18,18));trees.push([x+u,z+v]);continue;}
      buildings.push({rings:rectangle(x+u,z+v,15+random()*5,14+random()*6),height:4+random()*8,color:palette[Math.floor(random()*palette.length)]});
    }
  }
  for(const dx of [-19,19])for(const dz of [-19,19]){
    parks.push(rectangle(44+dx,44+dz,22,22));
    for(const a of [-7,7])trees.push([44+dx+a,44+dz]);
  }
  for(const x of [12,76])for(const z of [16,30,58,72])trees.push([x,z]);
  return {kind:'illustrative',name:'Ixtlán del Río',source:'Synthetic city grid; plaza-inspired landmark, no OSM geometry',attribution:'MAQUETA ILUSTRATIVA · NO ES UNA RUTA REAL',buildings,roads,parks,trees,route:[[-176,176],[-176,88],[0,88],[44,88],[44,59]],destination:[44,44],bounds:[-320,-320,320,320]};
}
export function cameraPose(data:GeoData,frame:number,fps:number,duration:number) {
  const t=clamp(frame/Math.max(1,duration-1))*25;
  const progress=ease((t-3)/16);
  const sample=sampleRoute(data.route,progress),pt=sample.point;
  let eye:Vec3,target:Vec3;
  if(data.kind==='illustrative'){
    if(t<5){
      const a=ease(t/5);
      eye=[-265+60*a,350-110*a,300];target=[-65-62*a,0,72+52*a];
    }else if(t<19){
      const a=ease((t-5)/3);
      eye=mix3([-205,240,300],[pt[0]-120,170,pt[1]+145],a);
      target=mix3([-127,0,124],[pt[0]+28,0,pt[1]-18],a);
    }else{
      const a=ease((t-19)/6);
      eye=mix3([pt[0]-120,170,pt[1]+145],[92,49,117],a);
      target=mix3([pt[0]+28,0,pt[1]-18],[44,7,44],a);
    }
  }else{
    const [minX,minZ,maxX,maxZ]=data.bounds;
    const center:Point=[(minX+maxX)/2,(minZ+maxZ)/2];
    const span=Math.max(70,maxX-minX,maxZ-minZ);
    const a=ease(t/5),b=ease((t-19)/6),d=data.destination;
    eye=mix3(mix3([center[0]-span*.42,span*.55,center[1]+span*.48],[pt[0]-span*.18,span*.25,pt[1]+span*.2],a),[d[0]+48,49,d[1]+73],b);
    target=mix3(mix3([center[0],0,center[1]],[pt[0],0,pt[1]],a),[d[0],3,d[1]],b);
  }
  return {eye,target,progress,sample,t,fps};
}
