import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const root='public/brands/axl-rivera/projects/panem-sistema-de-poder/references/characters',source=JSON.parse(readFileSync('scripts/panem-character-sources.json','utf8'));
mkdirSync(root,{recursive:false});
for(const item of source.items){
 const u=new URL(item.sourceUrl);if(!/^assets[123]\.cbsnewsstatic\.com$/.test(u.hostname)||u.protocol!=='https:')throw Error('Fuente no prevista');
 const response=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('HTTP '+response.status+' para '+item.id);
 const b=Buffer.from(await response.arrayBuffer());
 if(b.length<5000||b.length>2*1024*1024||b[0]!==255||b[1]!==216||b[2]!==255||b.at(-2)!==255||b.at(-1)!==217)throw Error('JPEG inválido '+item.id);
 writeFileSync(join(root,item.file),b,{flag:'wx'});
 item.bytes=b.length;item.sha256=createHash('sha256').update(b).digest('hex');
}
source.status='imported-private-review-rights-pending';
writeFileSync(join(root,'provenance.json'),JSON.stringify(source,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({items:source.items.map(x=>({id:x.id,bytes:x.bytes,sha256:x.sha256})),status:source.status}));
