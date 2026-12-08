// Explicit opt-in acquisition or offline import. No automatic retries, network at render time or CI.
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {convertOverpass} from './geo-overpass.mjs';
const args=process.argv.slice(2),option=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1];};
const query=readFileSync(new URL('./geo-ixtlan.overpassql',import.meta.url),'utf8');
if(args.includes('--print-query')){console.log(query);process.exit(0);}
const input=option('--input'),fetchRequested=args.includes('--fetch');
if(Boolean(input)===fetchRequested)throw Error('Use exactly one of --fetch or --input <raw-overpass.json>');
const origin=[-104.36935,21.03569];
const endpoints=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
const endpoint=option('--endpoint')??endpoints[0];
if(!endpoints.includes(endpoint))throw Error('Endpoint not allowed; use one of '+endpoints.join(', '));
const output=option('--output')??'src/brands/axl-rivera/projects/geoengine-ixtlan/geo-data.local.json';
const rawPath=option('--raw')??'out/geo/ixtlan-overpass.json';
let bytes;
if(input)bytes=readFileSync(input);
else{
 const response=await fetch(endpoint,{method:'POST',body:new URLSearchParams({data:query}),signal:AbortSignal.timeout(45000),headers:{'User-Agent':'MotionStudio-GeoEngine/0.3 (one bounded local map extract)'}});
 if(!response.ok)throw Error('Overpass HTTP '+response.status+'; choose an alternate endpoint explicitly or import an offline export');
 bytes=Buffer.from(await response.arrayBuffer());
}
const raw=JSON.parse(bytes.toString('utf8'));
mkdirSync(dirname(rawPath),{recursive:true});writeFileSync(rawPath,bytes);
const data=convertOverpass(raw,origin,input?'OpenStreetMap / imported Overpass JSON':endpoint);
const sha256=createHash('sha256').update(bytes).digest('hex');
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output+'.tmp',JSON.stringify({data,provenance:{sha256,source:data.source,sourceDate:data.sourceDate,origin,attribution:data.attribution}},null,2)+'\n');renameSync(output+'.tmp',output);
console.log(JSON.stringify({output,sha256,sourceDate:data.sourceDate,buildings:data.buildings.length,roads:data.roads.length,parks:data.parks.length,trees:data.trees.length,routeSource:data.routeSource,routeKind:data.routeKind,coverage:data.coverage},null,2));
