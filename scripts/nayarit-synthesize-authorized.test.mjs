import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {synthesize,evaluate,AUTH,CAP,VOICE,MODEL,SETTINGS} from './nayarit-synthesize-authorized.mjs';
const model={model_id:MODEL,can_do_text_to_speech:true,token_cost_factor:.5,maximum_text_length_per_request:5000};
const voice={voice_id:VOICE,name:'George - Spanish Friendly Narrator'};
const sub={status:'active',character_limit:10000,character_count:10,max_credit_limit_extension:0};
const standard={voices:[{voice_id:VOICE}]};
test('Preflight confirma tarifa y excedentes desactivados',()=>{
 assert.equal(evaluate([model],voice,sub,standard).ready,true);
 assert.equal(evaluate([model],voice,{...sub,max_credit_limit_extension:10},standard).ready,false);
 assert.equal(evaluate([model],voice,sub,{voices:[]}).ready,false);
 assert.equal(evaluate([model],voice,{...sub,character_count:9999},standard).ready,false);
});
test('Una toma autorizada, bloqueo sin preflight, no reintentos',async()=>{
 const root=mkdtempSync(join(tmpdir(),'nep-test-'));let posts=0;
 try{
 const fetcher=async(url,opts)=>{posts++;assert.equal(opts.method,'POST');assert.match(url,/text-to-speech/);const body=JSON.parse(opts.body);assert.equal(body.model_id,MODEL);assert.equal(Array.from(body.text).length,CAP);assert.deepEqual(body.voice_settings,SETTINGS);const audio=Buffer.alloc(2000);audio.write('ID3');return new Response(audio,{headers:{'character-cost':'643'}});};
 const args={key:'mock',authorized:AUTH,firstAttempt:true,fetcher};
 await assert.rejects(()=>synthesize({...args,output:join(root,'blocked'),check:async()=>({ready:false})}),/Preflight/);
 assert.equal(posts,0);
 await assert.rejects(()=>synthesize({...args,firstAttempt:false,output:join(root,'retry')}),/autorización/);
 const output=join(root,'approved');
 const r=await synthesize({...args,output,check:async()=>({ready:true,estimatedCredits:CAP})});
 assert.equal(posts,1);assert.equal(r.actualCredits,643);assert.equal(readFileSync(join(output,'narration.mp3')).length,2000);
 await assert.rejects(()=>synthesize({...args,output}),/existe/);assert.equal(posts,1);
 }finally{rmSync(root,{recursive:true,force:true});}
});
