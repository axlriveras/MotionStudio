import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,rmSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const logo=readFileSync(join(root,'public','brands','nayarit-en-punto','identity','logo-black.png'));
if(createHash('sha256').update(logo).digest('hex')!=='ed44c61ff15e9deffd50bcf3103e6f1f3bf437774d064fed7978a9c4eb5afe18')throw new Error('NEP official logo integrity mismatch');
if(logo.readUInt32BE(16)!==720||logo.readUInt32BE(20)!==417)throw new Error('NEP logo dimensions mismatch');
const cache=join(root,'.cache');mkdirSync(cache,{recursive:true});
const dir=mkdtempSync(join(cache,'nep-brand-'));
const cli=join(root,'node_modules','@remotion','cli','remotion-cli.js');
const entry=join(root,'src','brands','nayarit-en-punto','identity','preview-entry.tsx');
const frames=[50,140,230,330,450];
const keepReview=process.env.NEP_KEEP_REVIEW==='1';
try{
  for(const frame of frames){
    const out=join(dir,'frame-'+frame+'.png');
    const r=spawnSync(process.execPath,[cli,'still',entry,'NEPResearchBoardPreview',out,'--frame='+frame,'--is-production=false'],{cwd:root,stdio:'inherit'});
    if(r.error||r.status!==0)throw r.error??new Error('NEP still failed: '+frame);
    const b=readFileSync(out);
    if(b.length<32||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==1080||b.readUInt32BE(20)!==1920)throw new Error('Unexpected PNG: '+frame);
  }
  if(keepReview){
    const review=join(cache,'nep-review');
    mkdirSync(review,{recursive:true});
    for(const frame of frames)copyFileSync(join(dir,'frame-'+frame+'.png'),join(review,'frame-'+frame+'.png'));
  }
  console.log('NEP motion identity: 5 representative Remotion stills, 1080x1920.');
}finally{rmSync(dir,{recursive:true,force:true});}
