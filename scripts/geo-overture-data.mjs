/** Overture building footprints merged conservatively into the frozen OSM snapshot. */
export function mergeOverture(base,fc,release=null){
  // Pure offline conversion. Geometry coordinates remain in the original local projection.
  if(base?.kind!=="geographic"||base.sourceType!=="osm-snapshot"||!base.origin||!base.bounds||!base.buildings?.length)throw Error("Expected the frozen Ixtlan OSM snapshot");
  if(fc?.type!=="FeatureCollection"||!Array.isArray(fc.features))throw Error("Expected Overture GeoJSON FeatureCollection");
  const crs=fc.crs?.properties?.name;
  if(fc.crs&&!(typeof crs==="string"&&/(?:EPSG(?::|::|\/0\/)4326|CRS84)$/i.test(crs)))throw Error("Reproject to EPSG:4326 lon/lat");
  const [lon,lat]=base.origin,R=6371008.8*Math.PI/180,k=R*Math.cos(lat*Math.PI/180);
  const project=p=>{
    if(!Array.isArray(p)||p.length<2||!Number.isFinite(p[0])||!Number.isFinite(p[1])||Math.abs(p[0])>180||Math.abs(p[1])>=85)throw Error("Bad coordinate");
    return [(p[0]-lon)*k,-(p[1]-lat)*R];
  };
  const eps=1e-6;
  const equal=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<eps;
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const within=(p,a,b)=>Math.abs(cross(a,b,p))<eps&&p[0]>=Math.min(a[0],b[0])-eps&&p[0]<=Math.max(a[0],b[0])+eps&&p[1]>=Math.min(a[1],b[1])-eps&&p[1]<=Math.max(a[1],b[1])+eps;
  const intersects=(a,b,c,d)=>{
    const x=cross(a,b,c),y=cross(a,b,d),u=cross(c,d,a),v=cross(c,d,b);
    return ((x>eps&&y< -eps||x< -eps&&y>eps)&&(u>eps&&v< -eps||u< -eps&&v>eps))||within(c,a,b)||within(d,a,b)||within(a,c,d)||within(b,c,d);
  };
  const edges=r=>r.map((a,i)=>[a,r[(i+1)%r.length]]);
  const area=r=>r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-a[1]*b[0];},0)/2;
  const ringCross=(r,s)=>edges(r).some(([a,b])=>edges(s).some(([c,d])=>intersects(a,b,c,d)));
  const inside=(p,r)=>{let found=false;for(const [a,b] of edges(r)){if(within(p,a,b))return true;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])found=!found;}return found;};
  const contains=(poly,p)=>inside(p,poly[0])&&!poly.slice(1).some(r=>inside(p,r));
  const box=poly=>{let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity;for(const p of poly[0]){x=Math.min(x,p[0]);z=Math.min(z,p[1]);X=Math.max(X,p[0]);Z=Math.max(Z,p[1]);}return [x,z,X,Z];};
  const boxesTouch=(a,b)=>a[0]<=b[2]+eps&&a[2]>=b[0]-eps&&a[1]<=b[3]+eps&&a[3]>=b[1]-eps;
  // Conservative OSM-priority rule: reject touching as well as overlapping candidates.
  // This deliberately sacrifices uncertain adjacent coverage instead of overwriting OSM.
  const conflict=(poly,other)=>boxesTouch(box(poly),box(other))&&(poly.some(r=>other.some(s=>ringCross(r,s)))||contains(poly,other[0][0])||contains(other,poly[0][0]));
  const makeRing=raw=>{
    if(!Array.isArray(raw)||raw.length<4)throw Error("Too few ring coordinates");
    const pts=raw.map(project);
    if(!equal(pts[0],pts.at(-1)))throw Error("Open ring");
    pts.pop();
    const r=pts.filter((p,i)=>i===0||!equal(p,pts[i-1]));
    if(r.length>2&&equal(r[0],r.at(-1)))r.pop();
    if(r.length<3||Math.abs(area(r))<1)throw Error("Degenerate ring");
    if(r.length>1200)throw Error("Ring exceeds local validation limit");
    const es=edges(r);
    for(let i=0;i<es.length;i++)for(let j=i+2;j<es.length;j++){
      if(i===0&&j===es.length-1)continue;
      if(intersects(...es[i],...es[j]))throw Error("Self-intersecting ring");
    }
    return r;
  };
  const polygon=raw=>{
    if(!Array.isArray(raw)||!raw.length)throw Error("Empty polygon");
    const rings=raw.map(makeRing);
    for(let i=1;i<rings.length;i++){
      if(!inside(rings[i][0],rings[0])||ringCross(rings[i],rings[0]))throw Error("Invalid hole");
      for(let j=1;j<i;j++)if(ringCross(rings[i],rings[j])||inside(rings[i][0],rings[j])||inside(rings[j][0],rings[i]))throw Error("Overlapping holes");
    }
    return rings;
  };
  const [x0,z0,x1,z1]=base.bounds;
  const positive=(v,max)=>typeof v==="number"&&Number.isFinite(v)&&v>0&&v<=max;
  const color=v=>typeof v==="string"&&/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)?v:null;
  const obj=v=>{if(typeof v==="string"){try{return JSON.parse(v)}catch{return null}}return v;};
  const string=v=>typeof v==="string"?v.slice(0,200):"";
  const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
  const walls=["#d6c8b5","#e9ddca","#ceb09c","#d8d4c9","#e5d7b5","#c8c5bd"],roofs=["#b1aaa0","#bdb5a8","#c7b7a2","#afa99f"];
  const stats={inputFeatures:fc.features.length,acceptedFeatures:0,addedFootprints:0,osmConflicts:0,outside:0,invalid:0,ignored:0,duplicates:0,reportedHeight:0,floorsEstimate:0,defaultHeight:0,sourceDatasets:{},hasParts:0};
  const additions=[],ids=new Set();
  for(const feature of fc.features){
    const p=feature?.properties??{},g=feature?.geometry;
    if((p.theme&&p.theme!=="buildings")||(p.type&&p.type!=="building")||p.is_underground===true||p.is_underground==="true"||positive(p.min_height,900)){stats.ignored++;continue;}
    if(!["Polygon","MultiPolygon"].includes(g?.type)){stats.ignored++;continue;}
    const id=string(p.id??feature.id);if(!id){stats.invalid++;continue;}if(ids.has(id)){stats.duplicates++;continue;}
    let polys;
    try{polys=(g.type==="Polygon"?[g.coordinates]:g.coordinates).map(polygon);}catch{stats.invalid++;continue;}
    if(!polys.length){stats.invalid++;continue;}
    if(polys.some(poly=>poly.flat().some(([x,z])=>x<x0||x>x1||z<z0||z>z1))){stats.outside++;continue;}
    if(polys.some(poly=>base.buildings.some(b=>conflict(poly,b.rings)))){stats.osmConflicts++;continue;}
    // Overture has already conflated multiple sources. Preserve its distinct feature IDs
    // rather than trying to resolve legitimate overlapping structures within one source.
    ids.add(id);stats.acceptedFeatures++;
    const h=hash(id),height=positive(p.height,150)?p.height:positive(p.num_floors,50)?p.num_floors*3.1:5.5;
    const heightSource=positive(p.height,150)?"overture-reported":positive(p.num_floors,50)?"overture-floors-estimate":"default-estimate";
    const wc=color(p.facade_color),rc=color(p.roof_color),names=obj(p.names),sources=obj(p.sources);
    const datasets=Array.isArray(sources)?[...new Set(sources.map(s=>string(s?.dataset)).filter(Boolean))]:[];
    for(const ds of datasets)stats.sourceDatasets[ds]=(stats.sourceDatasets[ds]??0)+1;
    if(p.has_parts===true)stats.hasParts++;
    for(const [i,rings] of polys.entries()){
      if(heightSource==="overture-reported")stats.reportedHeight++;
      else if(heightSource==="overture-floors-estimate")stats.floorsEstimate++;
      else stats.defaultHeight++;
      stats.addedFootprints++;
      additions.push({rings,height,heightSource,sourceId:"overture/"+id+(polys.length>1?"/"+i:""),name:string(names?.primary??p.name),buildingType:string(p.class??p.subtype),buildingSubtype:string(p.subtype),sourceFloors:positive(p.num_floors,50)?p.num_floors:undefined,sourceDatasets:datasets,hasParts:p.has_parts===true,roofShape:string(p.roof_shape)||"unknown",roofHeight:positive(p.roof_height,150)?p.roof_height:undefined,roofMaterial:string(p.roof_material),facadeMaterial:string(p.facade_material),color:wc??walls[h%walls.length],colorSource:wc?"overture-tag":"estimate",roofColor:rc??roofs[h%roofs.length],roofColorSource:rc?"overture-tag":"estimate"});
    }
  }
  if(!additions.length)throw Error("No eligible new building footprints in the Ixtlan extent. Existing snapshot not modified.");
  return {...base,sourceType:"osm-overture",source:base.source+" + Overture Maps Foundation buildings",attribution:"© OpenStreetMap contributors · Overture Maps Foundation (ODbL)",buildings:[...base.buildings,...additions],buildingCoverage:{...stats,release}};
}
