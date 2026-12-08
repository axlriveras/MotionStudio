// Run explicitly in an internet-enabled environment; never called by Studio, CI, or render.
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {dirname} from 'node:path';
import {convertOverpass} from './geo-overpass.mjs';
const args=process.argv.slice(2);
const option=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1];};
const input=option('--input'), fetchRequested=args.includes('--fetch');
if(Boolean(input)===fetchRequested)throw Error('Use exactly one of --fetch or --input <raw-overpass.json>');
// Approximate area of interest from a geotagged photo of the plaza, not the coordinates of the kiosk itself.
const origin=[-104.368832,21.035118], radius=.004;
const [lon,lat]=origin,bbox=[lat-radius,lon-radius,lat+radius,lon+radius].join(',');
const endpoint='https://overpass-api.de/api/interpreter';
const output=option('--output')??'src/brands/axl-rivera/projects/geoengine-ixtlan/geo-data.local.json';
const rawPath=option('--raw')??'out/geo/ixtlan-overpass.json';
let raw;
if(input){raw=JSON.parse(readFileSync(input,'utf8'));}
else{
 const query='[out:json][timeout:25];(way["building"]('+bbox+');relation["building"]('+bbox+');way["highway"]('+bbox+');way["leisure"~"^(park|garden)$"]('+bbox+');relation["leisure"~"^(park|garden)$"]('+bbox+');way["landuse"="grass"]('+bbox+');node["natural"="tree"]('+bbox+'););out geom;';
 const response=await fetch(endpoint,{method:'POST',body:new URLSearchParams({data:query}),signal:AbortSignal.timeout(40000),headers:{'User-Agent':'MotionStudio-GeoEngine/0.2 (one bounded local map extract)'}});
 if(!response.ok)throw Error('Overpass HTTP '+response.status+'; no automatic retry');
 raw=await response.json();
 mkdirSync(dirname(rawPath),{recursive:true});
 writeFileSync(rawPath,JSON.stringify(raw,null,2)+'\n');
}
const data=convertOverpass(raw,origin,input?'OpenStreetMap / imported Overpass JSON':endpoint);
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output+'.tmp',JSON.stringify({data},null,2)+'\n');renameSync(output+'.tmp',output);
console.log(JSON.stringify({output,sourceDate:data.sourceDate,buildings:data.buildings.length,roads:data.roads.length,parks:data.parks.length,trees:data.trees.length,routeSource:data.routeSource,routeKind:data.routeKind,coverage:data.coverage},null,2));
