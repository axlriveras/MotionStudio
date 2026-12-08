import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {convertIxtlanSnapshot} from './geo-ixtlan-snapshot.mjs';
const input=process.argv[2]??'data/geo/ixtlan/osm-2026-12-08.json';
const output=process.argv[3]??'src/brands/axl-rivera/projects/geoengine-ixtlan/geo-ixtlan.snapshot.json';
const bytes=readFileSync(input),data=convertIxtlanSnapshot(JSON.parse(bytes));
const provenance={sha256:createHash('sha256').update(bytes).digest('hex'),sourceDate:data.sourceDate,license:'ODbL 1.0',source:input};
writeFileSync(output,JSON.stringify({data,provenance},null,2)+'\n');
console.log(JSON.stringify(data.snapshotCoverage,null,2));
