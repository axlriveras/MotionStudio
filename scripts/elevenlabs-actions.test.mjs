import test from 'node:test';
import assert from 'node:assert/strict';
import {parseInputs,execute,MAX_NARRATION_CHARS} from './elevenlabs-actions.mjs';
import {listVoices} from './audio-providers.mjs';
const base={ELEVENLABS_API_KEY:'test-only'};
test('lista es la operación predeterminada, sin autorización de pago',()=>assert.equal(parseInputs(base).operation,'list'));
test('requiere secreto y consentimiento explícito para voz',()=>{
  assert.throws(()=>parseInputs({}),/Secrets/);
  assert.throws(()=>parseInputs({...base,AUDIO_OPERATION:'voice',AUDIO_VOICE_ID:'voice',AUDIO_TEXT:'Hola'}),/Autoriza/);
});
test('bloquea texto excesivo y Voice ID inválido',()=>{
  const env={...base,AUDIO_OPERATION:'voice',AUDIO_ALLOW_PAID:'true',AUDIO_VOICE_ID:'voice',AUDIO_TEXT:'Hola'};
  assert.throws(()=>parseInputs({...env,AUDIO_TEXT:'a'.repeat(MAX_NARRATION_CHARS+1)}),/caracteres/);
  assert.throws(()=>parseInputs({...env,AUDIO_VOICE_ID:'../bad'}),/Voice ID/);
  assert.equal(parseInputs(env).voiceId,'voice');
});
test('lista paginada y minimizada sin solicitudes de generación',async()=>{
  let n=0;
  const data=await listVoices({key:'test-only',search:'español'},async(url,opts)=>{
    assert.equal(opts.method,'GET');assert.equal(opts.headers['xi-api-key'],'test-only');
    const parsed=new URL(url);assert.equal(parsed.pathname,'/v2/voices');assert.equal(parsed.searchParams.get('search'),'español');
    n++;if(n===2)assert.equal(parsed.searchParams.get('next_page_token'),'next');
    return Response.json({voices:[{voice_id:'id'+n,name:'Voice '+n,labels:{language:'es'},samples:['private']}],has_more:n===1,next_page_token:n===1?'next':null});
  });
  assert.equal(n,2);assert.equal(data.truncated,false);assert.equal(data.voices.length,2);assert.equal(data.voices[0].samples,undefined);
});
test('paginación repetida se rechaza',async()=>{
  await assert.rejects(listVoices({key:'mock'},async()=>Response.json({voices:[],has_more:true,next_page_token:'same'})),/Paginación/);
});
test('genera MP3 y tiempos sin incluir credencial en entregables',async()=>{
  const inputs=parseInputs({...base,AUDIO_OPERATION:'voice',AUDIO_ALLOW_PAID:'true',AUDIO_TEXT:'Hola',AUDIO_VOICE_ID:'chosen'});
  const result=await execute(inputs,async(url,opts)=>{
    assert.match(url,/chosen\/with-timestamps/);assert.equal(JSON.parse(opts.body).text,'Hola');
    return Response.json({audio_base64:'YWJj',alignment:{characters:['H','o','l','a'],character_start_times_seconds:[0,.1,.2,.3],character_end_times_seconds:[.1,.2,.3,.4]}});
  });
  assert.deepEqual(Object.keys(result.files),['narration.mp3','words.json','metadata.json']);
  assert.equal(JSON.parse(result.files['words.json'])[0].endMs,400);
  assert.ok(!JSON.stringify(result).includes('test-only'));
});
