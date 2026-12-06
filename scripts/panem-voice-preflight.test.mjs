import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evaluate,preflight} from './panem-voice-preflight.mjs';
const models=[{model_id:'eleven_v4',can_do_text_to_speech:true,token_cost_factor:1,maximum_text_length_per_request:5000}];
const voice={voice_id:'vFfadXv092ei40kxCwlq',name:'George - Spanish Friendly Narrator',sharing:{rate:0}};
const sub={status:'active',character_limit:30000,character_count:10000,max_credit_limit_extension:0};
test('Preflight cierra ante coste, saldo o facturación inciertos',()=>{
 assert.equal(evaluate(models,voice,sub,9000).readyForSeparateBoundedSynthesis,true);
 assert.equal(evaluate(models,voice,{...sub,max_credit_limit_extension:'unlimited'},9000).readyForSeparateBoundedSynthesis,false);
 assert.equal(evaluate(models,{...voice,sharing:{rate:.05}},sub,9000).readyForSeparateBoundedSynthesis,false);
 assert.equal(evaluate(models,voice,{...sub,character_count:29999},9000).readyForSeparateBoundedSynthesis,false);
 assert.equal(evaluate(models,voice,sub,10001).readyForSeparateBoundedSynthesis,false);
});
test('Preflight GET exclusivo, no devuelve datos privados',async()=>{
 let count=0;
 const result=await preflight('mock-secret',async(url,opts)=>{
  assert.equal(opts.method,'GET');count++;
  if(url.endsWith('/v1/models'))return Response.json(models);
  if(url.includes('/v1/voices/'))return Response.json({...voice,email:'private@example.invalid'});
  return new Response('',{status:401});
 });
 assert.equal(count,5);
 assert.equal(result.readyForSeparateBoundedSynthesis,false);
 assert.equal(result.endpointStatus[2],401);
 assert.equal(result.historicalCost.status,'history-unavailable');
 assert.ok(!JSON.stringify(result).includes('mock-secret'));
 assert.ok(!JSON.stringify(result).includes('private@example.invalid'));
});

test('La lista con tarifa estándar debe contener exactamente la voz seleccionada',()=>{
 const unknown={...voice,sharing:null,category:'professional'};
 assert.equal(evaluate(models,unknown,sub,7033,{voices:[]}).readyForSeparateBoundedSynthesis,false);
 assert.equal(evaluate(models,unknown,sub,7033,{voices:[{voice_id:'otra'}]}).readyForSeparateBoundedSynthesis,false);
 assert.equal(evaluate(models,unknown,sub,7033,{voices:[unknown]}).readyForSeparateBoundedSynthesis,true);
 assert.equal(evaluate(models,unknown,sub,7033,{voices:[{...unknown,sharing:{rate:0.05}}]}).readyForSeparateBoundedSynthesis,false);
});
