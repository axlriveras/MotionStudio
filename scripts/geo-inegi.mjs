// Explicit, local-only acquisition. No calls from Studio, render or CI.
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {convertInegi} from './geo-inegi-data.mjs';
const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1];};
const endpoints={blocks:'https://gaia.inegi.org.mx/wscatgeo/v2/geo/mza/18/006/0001/U',roads:'https://gaia.inegi.org.mx/wscatgeo/v2/geo/vialidades/180060001'};
const origin=[-104.36935,21.03569];
const fetchRequested=args.includes('--fetch'),blockFile=opt('--blocks'),roadFile=opt('--roads');
if(fetchRequested?(blockFile||roadFile):(!blockFile||!roadFile))throw Error('Use --fetch OR --blocks blocks.geojson --roads roads.geojson');
const output=opt('--output')??'src/brands/axl-rivera/projects/geoengine-ixtlan/geo-inegi.local.json';
const rawDir=opt('--raw-dir')??'out/geo/inegi';
const layers={},provenance={origin,crs:'EPSG:4326',downloadedAt:fetchRequested?new Date().toISOString():null,sourceDate:opt('--source-date')??null,layers:{}};
for(const [key,url] of Object.entries(endpoints)){
  let bytes;
  if(fetchRequested){
    const response=await fetch(url,{signal:AbortSignal.timeout(45000),headers:{Accept:'application/geo+json, application/json'}});
    if(!response.ok)throw Error('INEGI '+key+' HTTP '+response.status+'; import offline or retry manually');
    bytes=Buffer.from(await response.arrayBuffer());
  }else bytes=readFileSync(key==='blocks'?blockFile:roadFile);
  layers[key]=JSON.parse(bytes.toString('utf8'));
  mkdirSync(rawDir,{recursive:true});writeFileSync(rawDir+'/'+key+'.geojson',bytes);
  provenance.layers[key]={url,mode:fetchRequested?'downloaded':'provided-local-file',sha256:createHash('sha256').update(bytes).digest('hex')};
}
const data=convertInegi(layers.blocks,layers.roads,origin);
data.sourceDate=provenance.sourceDate;
mkdirSync(dirname(output),{recursive:true});writeFileSync(output+'.tmp',JSON.stringify({data,provenance},null,2)+'\n');renameSync(output+'.tmp',output);
console.log(JSON.stringify({output,...data.sourceCoverage,routeSource:data.routeSource,routeKind:data.routeKind,sourceDate:data.sourceDate},null,2));
