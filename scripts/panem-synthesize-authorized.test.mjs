import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareBatch,generateOne,runBatch} from './panem-synthesize-authorized.mjs';
test('Lote aprobado conserva capítulos y caracteres exactos',()=>{
 const c=prepareBatch();assert.equal(c.length,7);assert.equal(c.reduce((n,x)=>n+x.characters,0),7033);assert.equal(c[0].slug,'origen');assert.equal(c.at(-1).slug,'cierre');
});
test('El preflight bloquea POST y la respuesta exitosa usa V4 y ajustes aprobados',async()=>{
 const c=prepareBatch()[0];let calls=0;
 await assert.rejects(()=>generateOne(c,'mock',{check:async()=>({readyForSeparateBoundedSynthesis:false}),fetcher:async()=>{calls++;throw Error('POST prohibido')}}),/Preflight/);assert.equal(calls,0);
 const r=await generateOne(c,'mock',{check:async()=>({readyForSeparateBoundedSynthesis:true,estimatedCredits:c.characters}),fetcher:async(url,opts)=>{calls++;assert.match(url,/text-to-speech/);assert.equal(opts.method,'POST');const body=JSON.parse(opts.body);assert.equal(body.model_id,'eleven_v4');assert.deepEqual(body.voice_settings,{stability:.5,similarity_boost:.75,clone_strength:0});const audio=Buffer.alloc(2000);audio.write('ID3');return new Response(audio,{headers:{'character-cost':String(c.characters)}});}});
 assert.equal(r.actual,c.characters);assert.equal(calls,1);
});
test('Sin autorización o primera ejecución no hace solicitudes',async()=>{
 await assert.rejects(()=>runBatch({key:'mock',authorized:'',firstAttempt:true}),/autorización/);
 await assert.rejects(()=>runBatch({key:'mock',authorized:'panem-20261206-7033-credits',firstAttempt:false}),/autorización/);
});
