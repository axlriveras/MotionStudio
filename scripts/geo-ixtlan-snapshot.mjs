/** Exact snapshot conversion, no network and no synthetic buildings. */
export function convertIxtlanSnapshot(raw){
 const origin=[-104.36935,21.03569],R=6371008.8*Math.PI/180,k=R*Math.cos(origin[1]*Math.PI/180),rad=470;
 if(!Array.isArray(raw?.elements)||raw.remark)throw Error("Invalid or incomplete Overpass extract");
 const project=g=>{if(!Number.isFinite(g?.lon)||!Number.isFinite(g?.lat))throw Error("Invalid point");return [(g.lon-origin[0])*k,-(g.lat-origin[1])*R];};
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const len=p=>p.slice(1).reduce((s,b,i)=>s+dist(p[i],b),0);
 const clip=(points)=>{
  let active=null;const parts=[];
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i];let lo=0,hi=1;
   for(let j=0;j<2;j++){const d=b[j]-a[j];if(Math.abs(d)<1e-10){if(Math.abs(a[j])>rad){hi=-1;break;}continue;}const u=(-rad-a[j])/d,v=(rad-a[j])/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));}
   if(hi<=lo){active=null;continue;}
   const p=mix(a,b,lo),q=mix(a,b,hi);
   if(!active||dist(active.at(-1),p)>1e-5){active=[p];parts.push(active);}
   if(dist(active.at(-1),q)>1e-7)active.push(q);
  }
  return parts.filter(p=>p.length>=2&&len(p)>0);
 };
 const ways=new Map(raw.elements.filter(e=>e.type==="way").map(e=>[e.id,e]));
 const roads=[],buildings=[],positions=new Map(),graph=new Map();let vertices=0,sourceRoads=0;
 for(const e of ways.values()){
  const t=e.tags??{},p=e.geometry?.map(project);if(!p||p.length<2)continue;vertices+=p.length;
  if(t.highway){
   sourceRoads++;
   const width=({primary:9,tertiary:8,residential:5.8,service:3.4})[t.highway]??5;
   clip(p).forEach((points,i)=>roads.push({points,width,sourceId:"way/"+e.id,part:i,name:t.name??"",highway:t.highway,widthSource:"estimate",layer:t.layer??"0",bridge:t.bridge??"",oneway:t.oneway??""}));
   if(!t.bridge&&!t.tunnel&&t.highway!=="service"&&e.nodes?.length===p.length){
    for(let i=0;i<p.length;i++){
     const id=e.nodes[i];if(positions.has(id)&&dist(positions.get(id),p[i])>1e-5)throw Error("Inconsistent source node");positions.set(id,p[i]);
     if(!graph.has(id))graph.set(id,new Set());
     if(i>0&&id!==e.nodes[i-1]){graph.get(id).add(e.nodes[i-1]);graph.get(e.nodes[i-1]).add(id);}
    }
   }
  }
  if(t.building&&t.building!=="no"){
   if(p.length<4||dist(p[0],p.at(-1))>1e-5)throw Error("Unclosed building");
   const ring=p.slice(0,-1);if(ring.some(q=>Math.abs(q[0])>rad||Math.abs(q[1])>rad))continue;
   buildings.push({rings:[ring],height:6,heightSource:"default-estimate",sourceId:"way/"+e.id,name:t.name??"",color:"#b7aa92",roofColor:"#e3d8bd",buildingType:t.building,colorSource:"estimate",roofColorSource:"estimate"});
  }
 }
 // Road-centerline faces are inferred ground areas, not cadastral or official blocks.
 // Only shared OSM nodes join the graph; bridges/tunnels and service roads are excluded.
 const sorted=new Map([...graph].map(([id,neighbors])=>{const p=positions.get(id);return [id,[...neighbors].sort((a,b)=>{const u=positions.get(a),v=positions.get(b);return Math.atan2(u[1]-p[1],u[0]-p[0])-Math.atan2(v[1]-p[1],v[0]-p[0]);})];}));
 const seen=new Set(),blocks=[];
 for(const [id,ns] of sorted)for(const to of ns){
  const first=id+"/"+to;if(seen.has(first))continue;
  let a=id,b=to;const ring=[];let closed=false;
  for(let i=0;i<2000;i++){
   const edge=a+"/"+b;
   if(seen.has(edge)){closed=edge===first;break;}
   seen.add(edge);ring.push(positions.get(a));
   const nexts=sorted.get(b),index=nexts.indexOf(a);if(index<0||!nexts.length)break;
   const next=nexts[(index-1+nexts.length)%nexts.length];a=b;b=next;
  }
  if(!closed||ring.length<3||new Set(ring.map(p=>p.join(","))).size!==ring.length||ring.some(p=>Math.abs(p[0])>=rad||Math.abs(p[1])>=rad))continue;
  const area=ring.reduce((s,p,i)=>{const q=ring[(i+1)%ring.length];return s+p[0]*q[1]-p[1]*q[0];},0)/2;
  if(area>90&&area<100000)blocks.push({rings:[ring],sourceId:"inferred/"+blocks.length});
 }
 const a=ways.get(1055817684),b=ways.get(932759515);
 if(!a||!b||a.nodes.at(-1)!==b.nodes[0]||a.nodes.at(-1)!==1659828844)throw Error("Missing verified shared intersection");
 const ap=a.geometry.map(project),bp=b.geometry.map(project),out=[ap.at(-1)];
 let remain=180;
 for(let i=ap.length-2;i>=0;i--){const p=out.at(-1),q=ap[i],d=dist(p,q);if(d>=remain){out.push(mix(p,q,remain/d));break;}out.push(q);remain-=d;}
 const route=out.reverse();
 let nearest=null;
 for(let i=1;i<bp.length;i++){const p=bp[i-1],q=bp[i],dx=q[0]-p[0],dz=q[1]-p[1],dd=dx*dx+dz*dz;if(dd<1e-12)continue;const t=Math.max(0,Math.min(1,(-p[0]*dx-p[1]*dz)/dd)),v=mix(p,q,t),d=Math.hypot(...v);if(!nearest||d<nearest.d)nearest={v,d,i};}
 if(!nearest||nearest.d>50)throw Error("Reference endpoint outside expected range");
 route.push(...bp.slice(1,nearest.i),nearest.v);
 return {kind:"geographic",sourceType:"osm-snapshot",name:"Ixtlán del Río",source:"OpenStreetMap / user-provided Overpass extract",attribution:"© OpenStreetMap contributors · ODbL",sourceDate:raw.osm3s?.timestamp_osm_base??null,origin,buildings,roads,blocks,parks:[],trees:[],route,destination:route.at(-1),bounds:[-470,-470,470,470],destinationLabel:"Ignacio Allende Norte",routeKind:"source-way-camera-trace-not-navigation",routeSource:"way/1055817684 + way/932759515",snapshotCoverage:{sourceRoads,vertices,sourceBuildings:buildings.length,renderedRoadParts:roads.length,inferredGroundAreas:blocks.length,traceMetres:len(route),distanceToCatalogMarker:nearest.d}};
}
