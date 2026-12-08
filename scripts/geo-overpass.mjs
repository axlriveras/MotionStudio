import {assembleMultipolygon} from './geo-multipolygon.mjs';
/** ODbL source conversion; fixture tests do not assert real coverage. */
export function convertOverpass(raw, origin, endpoint="offline Overpass JSON") {
  if(!Array.isArray(raw?.elements)||!Array.isArray(origin)||origin.length!==2||!origin.every(Number.isFinite)||Math.abs(origin[0])>180||Math.abs(origin[1])>=85)throw Error("Expected Overpass elements and valid lon/lat");
  if(raw.remark)throw Error("Overpass returned an incomplete result: "+raw.remark);
  const R=6371008.8, rad=Math.PI/180;
  const project=g=>{
    if(!g||!Number.isFinite(g.lon)||!Number.isFinite(g.lat)||Math.abs(g.lon)>180||Math.abs(g.lat)>=85)throw Error("Invalid coordinate");
    const p=[(g.lon-origin[0])*rad*R*Math.cos(origin[1]*rad),-(g.lat-origin[1])*rad*R];
    if(Math.hypot(...p)>10000)throw Error("Feature exceeds local projection radius");
    return p;
  };
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const path=g=>{
    if(!Array.isArray(g))throw Error("Missing way geometry");
    const points=g.map(project).filter((p,i,arr)=>i===0||distance(p,arr[i-1])>1e-7);
    if(points.length<2)throw Error("Degenerate path");
    return points;
  };
  const ring=g=>{
    const p=path(g); if(p.length<4||distance(p[0],p.at(-1))>1e-6)throw Error("Open polygon");
    p.pop();const area=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0)/2;
    if(Math.abs(area)<1)throw Error("Degenerate ring");
    return [p];
  };
  const metre=v=>{const m=String(v??"").trim().match(/^([0-9]+(?:\.[0-9]+)?)\s*(?:m)?$/i);return m?Number(m[1]):NaN;};
  const buildings=[],roads=[],parks=[],trees=[];let skippedRelations=0,skippedInvalid=0,estimatedHeights=0;
  const colors=["#e1c2a1","#e9ddc9","#d1a182","#e8e3d6","#c8c5b9","#efd6a1"];
  // Process relations first. Suppress only duplicate polygon member ways with a matching feature class.
  const handled=new Set(), prepared=[];
  const category=t=>t?.building&&t.building!=="no"?"building":t?.leisure==="park"||t?.leisure==="garden"||t?.landuse==="grass"?"park":null;
  for(const e of raw.elements.filter(e=>e.type==="relation")){
    const t=e.tags??{}, cat=category(t);
    if(!cat||t.type!=="multipolygon"){skippedRelations++;continue;}
    try{
      const rings=assembleMultipolygon(e.members).map(poly=>poly.map(r=>ring(r)[0]));
      prepared.push({...e,localPolygons:rings});
      for(const m of e.members)if(m.type==="way")handled.add(cat+"/"+m.ref);
    }catch{skippedRelations++;}
  }
  for(const e of [...prepared,...raw.elements.filter(e=>e.type!=="relation")]){
    if(e.type==="way"&&handled.has(category(e.tags)+"/"+e.id)&&!e.tags?.highway)continue;
    const t=e.tags??{};
    try{
      if(e.type==="node"&&t.natural==="tree"){trees.push(project(e));continue;}
      if(e.type!=="way"&&e.type!=="relation")continue;
      const polygonParts=()=>e.localPolygons??[ring(e.geometry)];
      const sourceId=e.type+"/"+e.id;
      const colorValue=value=>/^#[0-9a-f]{6}$/i.test(String(value??""))?String(value):null;
      if(t.building&&t.building!=="no"){
        const h=metre(t.height), lev=Number(t["building:levels"]);
        const measured=h>=2&&h<=150,fromLevels=!measured&&Number.isFinite(lev)&&lev>=1&&lev<=50;
        for(const rings of polygonParts()){
          if(!measured)estimatedHeights++;
          const wall=colorValue(t["building:colour"]),roof=colorValue(t["roof:colour"]);
          buildings.push({rings,height:measured?h:fromLevels?lev*3:6,heightSource:measured?"osm-height":fromLevels?"osm-levels-estimate":"default-estimate",sourceId,name:t.name??"",buildingType:t.building,historic:t.historic??"",roofShape:t["roof:shape"]??"unknown",roofColor:roof??"#aaa69c",roofColorSource:roof?"osm-tag":"estimate",color:wall??colors[Math.abs(Number(e.id))%colors.length]??colors[0],colorSource:wall?"osm-tag":"estimate"});
        }
      } else if(t.highway&&!["proposed","construction","abandoned","raceway"].includes(t.highway)&&t.area!=="yes"){
        const measured=metre(t.width), pedestrian=["footway","path","pedestrian","steps","cycleway"].includes(t.highway);
        roads.push({points:path(e.geometry),width:measured>=1&&measured<=35?measured:pedestrian?2.5:["primary","secondary","tertiary"].includes(t.highway)?10:6,widthSource:measured>=1&&measured<=35?"osm-width":"estimated",sourceId:"way/"+e.id,name:t.name??"",highway:t.highway,access:t.access??"",foot:t.foot??"",layer:t.layer??"0",bridge:t.bridge??"",tunnel:t.tunnel??""});
      } else if(t.leisure==="park"||t.landuse==="grass"||t.leisure==="garden"){parks.push(...polygonParts());}
    }catch{skippedInvalid++;}
  }
  if(!buildings.length||!roads.length)throw Error("No mapped buildings and roads; refusing to substitute a synthetic city");
  // Choose a contiguous portion of a source road nearest the reference coordinate.
  // It is a cartographic camera trace, not directions or a legal pedestrian/vehicle route.
  let chosen=null;
  for(const r of roads){
    if(r.layer!=="0"||r.bridge&&r.bridge!=="no"||r.tunnel&&r.tunnel!=="no"||["private","no"].includes(r.access)||r.foot==="no"||["motorway","trunk","motorway_link","trunk_link","steps"].includes(r.highway))continue;
    for(let i=0;i<r.points.length-1;i++){
      const a=r.points[i],b=r.points[i+1], dx=b[0]-a[0],dz=b[1]-a[1],len2=dx*dx+dz*dz;
      if(len2<1e-9)continue;
      const u=Math.max(0,Math.min(1,(-a[0]*dx-a[1]*dz)/len2)),p=[a[0]+dx*u,a[1]+dz*u],d=Math.hypot(...p);
      const score=d+(r.name?0:15);
      if(!chosen||score<chosen.score)chosen={r,i,p,d,score};
    }
  }
  if(!chosen||chosen.d>150)throw Error("No suitable source road within 150 metres of the reference coordinate");
  const {r,i,p}=chosen;
  const left=[p,...r.points.slice(0,i+1).reverse()],right=[p,...r.points.slice(i+1)];
  function truncate(seq,max){
    const result=[seq[0]];let length=0;
    for(const b of seq.slice(1)){
      const a=result.at(-1),d=distance(a,b);
      if(d<1e-7)continue;
      if(length+d>=max){const q=(max-length)/d;result.push([a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]);break;}
      result.push(b);length+=d;
    }
    return result;
  }
  const track=truncate(left,180),other=truncate(right,180);
  const length=seq=>seq.slice(1).reduce((s,b,i)=>s+distance(seq[i],b),0);
  const route=(length(track)>=length(other)?track:other).reverse();
  if(length(route)<15)throw Error("Selected road trace too short");
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
  for(const [x,z] of [...buildings.flatMap(b=>b.rings.flat()),...roads.flatMap(r=>r.points),...parks.flat(2),...trees,...route]){
    minX=Math.min(minX,x);minZ=Math.min(minZ,z);maxX=Math.max(maxX,x);maxZ=Math.max(maxZ,z);
  }
  return {kind:"geographic",name:"Ixtlán del Río",source:endpoint,attribution:"© OpenStreetMap contributors · ODbL",origin,buildings,roads,parks,trees,route,destination:route.at(-1),bounds:[minX-30,minZ-30,maxX+30,maxZ+30],destinationLabel:r.name?`Tramo de ${r.name}`:"Tramo cartográfico",routeSource:r.sourceId,sourceDate:raw.osm3s?.timestamp_osm_base??null,coverage:{estimatedHeights,skippedRelations,skippedInvalid},routeKind:"source-way-camera-trace-not-navigation"};
}
