import {readFileSync,copyFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';

const [source,output]=process.argv.slice(2);
if(!source||!output)throw Error('Uso: node prepare-opening.mjs <carpeta del ZIP extraído> <props.json>');
const checks={
  'narration.mp3':'67bcf621f9ae20d72ad12de24f7567de557567d146ecea24c45509e2e07a699a',
  'words.json':'b8e86b8627ccc173b62012cf38c912ba435503392b448dee3d3941eed40ade05',
  'metadata.json':'0067c11b52f36d18c2d20ab56a9e8b306e3393ee17e339ba146fe0f17e5b83fc'
};
for(const [name,sha] of Object.entries(checks)){
  if(createHash('sha256').update(readFileSync(join(source,name))).digest('hex')!==sha)throw Error('Archivo distinto a la narración verificada: '+name);
}
const words=JSON.parse(readFileSync(join(source,'words.json'),'utf8'));
const meta=JSON.parse(readFileSync(join(source,'metadata.json'),'utf8'));
if(meta.voiceId!=='vFfadXv092ei40kxCwlq'||meta.model!=='eleven_multilingual_v2'||meta.inputCharacters!==478||meta.wordCount!==71||words.length!==71||words.at(-1)?.endMs!==34226)throw Error('Metadatos de voz inesperados.');
if(words.some((w,i)=>typeof w.text!=='string'||!Number.isFinite(w.startMs)||!Number.isFinite(w.endMs)||w.startMs<0||w.endMs<=w.startMs||(i>0&&w.startMs<words[i-1].startMs)))throw Error('Alineación inválida.');
const dir=resolve('public/brands/axl-rivera/projects/panem-sistema-de-poder');
mkdirSync(dir,{recursive:true});
copyFileSync(join(source,'narration.mp3'),join(dir,'narration.mp3'));
writeFileSync(output,JSON.stringify({narration:true,words}));
console.log('Audio original verificado; 71 palabras, último final 34226 ms.');
