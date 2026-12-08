// Offline GeoJSON importer. Does not fetch or infer a route.
// Usage: node --experimental-strip-types scripts/geo-import.mjs map.geojson route.geojson output.json lon lat
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {projectLonLat,routeMetrics} from '../src/shared/geo/model.ts';
const [mapPath,routePath,output,lon,lat]=process.argv.slice(2);
if(!mapPath||!routePath||!output||!Number.isFinite(Number(lon))||!Number.isFinite(Number(lat)))throw Error('Usage: geo-import.mjs map.geojson route.geojson output.json longitude latitude');
const origin=[Number(lon),Number(lat)];
const map=JSON.parse(readFileSync(mapPath,'utf8')),routeFile=JSON.parse(readFileSync(routePath,'utf8'));
if(map.type!=='FeatureCollection'||!Array.isArray(map.features))throw Error('Map must be a GeoJSON FeatureCollection');
const routeGeometry=routeFile.type==='Feature'?routeFile.geometry:routeFile;
if(routeGeometry?.type!=='LineString'||!Array.isArray(routeGeometry.coordinates))throw Error('Provide an explicitly chosen route LineString or Feature');
const project=(v)=>{
  if(!Array.isArray(v)||v.length<2||typeof v[0]!=='number'||typeof v[1]!=='number')throw Error('Invalid GeoJSON coordinate');
  return projectLonLat([v[0],v[1]],origin);
};
const path=(v)=>{const p=v.map(project);if(p.length<2)throw Error('Invalid line');return p;};
const polygon=(v)=>v.map(r=>{
  const pts=r.map(project);
  if(pts.length<4||pts[0][0]!==pts.at(-1)[0]||pts[0][1]!==pts.at(-1)[1])throw Error('Invalid closed polygon ring');
  return pts.slice(0,-1);
});
const route=path(routeGeometry.coordinates);routeMetrics(route);
const buildings=[],roads=[],parks=[],trees=[];
for(const f of map.features){
  const g=f?.geometry,p=f?.properties??{};if(!g)continue;
  if(p.building&&p.building!=='no'&&['Polygon','MultiPolygon'].includes(g.type)){
    const rings=g.type==='Polygon'?[g.coordinates]:g.coordinates;
    const raw=p.height==null?NaN:Number(String(p.height).replace(/m$/,'').trim());
    const levels=Number(p['building:levels']);
    const height=Number.isFinite(raw)&&raw>0?raw:Number.isFinite(levels)&&levels>0?levels*3:6;
    for(const r of rings)buildings.push({rings:polygon(r),height:Math.max(2,Math.min(150,height)),color:'#f1ede3'});
  }else if(p.highway&&['LineString','MultiLineString'].includes(g.type)){
    for(const l of g.type==='LineString'?[g.coordinates]:g.coordinates){
      const raw=Number(String(p.width??'').replace(/m$/,'').trim());
      roads.push({points:path(l),width:raw>0?Math.max(1,Math.min(35,raw)):['primary','secondary','tertiary'].includes(p.highway)?10:['footway','path','pedestrian'].includes(p.highway)?2.5:6});
    }
  }else if((p.leisure==='park'||p.landuse==='grass')&&['Polygon','MultiPolygon'].includes(g.type)){
    for(const r of g.type==='Polygon'?[g.coordinates]:g.coordinates)parks.push(polygon(r));
  }else if(p.natural==='tree'&&g.type==='Point'){trees.push(project(g.coordinates));}
}
if(!roads.length||!buildings.length)throw Error('Input must include road and building features');
const pts=[...route,...buildings.flatMap(b=>b.rings.flat()),...roads.flatMap(r=>r.points),...parks.flat(2),...trees];
let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
for(const [x,z] of pts){if(!Number.isFinite(x)||!Number.isFinite(z))throw Error('Non-finite projected point');minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}
const margin=30;
const data={kind:'geographic',name:map.name??'Mapa local',source:mapPath,attribution:'Fuente cartográfica local; comprobar licencia y atribución antes de publicar',origin,buildings,roads,parks,trees,route,destination:route.at(-1),bounds:[minX-margin,minZ-margin,maxX+margin,maxZ+margin]};
mkdirSync(dirname(output),{recursive:true});writeFileSync(output,JSON.stringify(data,null,2)+'\n');
console.log(JSON.stringify({output,buildings:buildings.length,roads:roads.length,trees:trees.length,routeMetresApprox:Math.round(routeMetrics(route).length)}));
