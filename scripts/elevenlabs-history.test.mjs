import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseRecovery,recoverHistory} from './elevenlabs-history.mjs';
import {parseInputs,execute} from './elevenlabs-actions.mjs';
const audio=Buffer.from('approved audio'),sha256=createHash('sha256').update(audio).digest('hex');
const input={voiceId:'voice',model:'eleven_v4',text:'[curious] Hola mundo',from:'2026-12-06T20:45:00Z',to:'2026-12-06T21:05:00Z',sha256,packetSha256:'a'.repeat(64)};
const req=parseRecovery(JSON.stringify(input)),date_unix=req.from+2;
const entry={history_item_id:'approved',voice_id:'voice',model_id:'eleven_v4',text:input.text,date_unix};
const chars=Array.from(input.text),alignment={characters:chars,character_start_times_seconds:chars.map((_,i)=>i*.1),character_end_times_seconds:chars.map((_,i)=>i*.1+.1)};
test('recuperación acotada no requiere autorizar síntesis',()=>{
  assert.equal(parseInputs({ELEVENLABS_API_KEY:'secret',AUDIO_OPERATION:'history',AUDIO_RECOVERY_REQUEST:JSON.stringify(input)}).operation,'history');
  assert.throws(()=>parseRecovery(JSON.stringify({...input,sha256:'x'})),/huellas/);
  assert.throws(()=>parseRecovery(JSON.stringify({...input,to:'2026-12-20T00:00:00Z'})),/siete días/);
});
test('recupera únicamente audio idéntico y marcas sin etiqueta',async()=>{
  let n=0;
  const result=await recoverHistory({key:'secret',request:req},async(url,opts)=>{
    assert.equal(opts.method,'GET');assert.equal(opts.headers['xi-api-key'],'secret');n++;
    const p=new URL(url);
    if(p.pathname==='/v1/history'){assert.equal(p.searchParams.get('voice_id'),'voice');return Response.json({history:[{...entry,voice_id:'unrelated'},entry],has_more:false});}
    if(p.pathname.endsWith('/audio'))return new Response(audio);
    return Response.json({...entry,alignments:{alignment}});
  });
  assert.equal(n,3);assert.equal(result.metadata.match,'file');assert.deepEqual(result.words.map(w=>w.text),['Hola','mundo']);
});
test('rechaza toma diferente sin recuperar metadatos ajenos',async()=>{
  let n=0;
  await assert.rejects(recoverHistory({key:'secret',request:req},async(url)=>{n++;return n===1?Response.json({history:[entry],has_more:false}):new Response('wrong');},()=>null),/No se encontró/);
  assert.equal(n,2);
});
test('conserva audio aprobado aunque no haya alineación',async()=>{
  const r=await recoverHistory({key:'secret',request:req},async(url)=>url.endsWith('/audio')?new Response(audio):new URL(url).pathname==='/v1/history'?Response.json({history:[entry],has_more:false}):Response.json(entry));
  assert.equal(r.metadata.alignmentStatus,'unavailable');assert.equal(r.words.length,0);assert.deepEqual(r.audio,audio);
});
test('v4 aplica ajustes por solicitud y no expone etiquetas',async()=>{
  const parsed=parseInputs({ELEVENLABS_API_KEY:'secret',AUDIO_OPERATION:'voice',AUDIO_ALLOW_PAID:'true',AUDIO_MODEL:'eleven_v4',AUDIO_TEXT:input.text,AUDIO_VOICE_ID:'voice'});
  const result=await execute(parsed,async(url,opts)=>{const body=JSON.parse(opts.body);assert.equal(body.model_id,'eleven_v4');assert.deepEqual(body.voice_settings,{stability:.5,similarity_boost:.75,clone_strength:0});return Response.json({audio_base64:audio.toString('base64'),alignment});});
  assert.deepEqual(JSON.parse(result.files['words.json']).map(w=>w.text),['Hola','mundo']);
});
test('v4 preserva una generación sin alineación en lugar de forzar reintento',async()=>{
  const parsed=parseInputs({ELEVENLABS_API_KEY:'secret',AUDIO_OPERATION:'voice',AUDIO_ALLOW_PAID:'true',AUDIO_MODEL:'eleven_v4',AUDIO_TEXT:input.text,AUDIO_VOICE_ID:'voice'});
  const r=await execute(parsed,async()=>Response.json({audio_base64:audio.toString('base64')}));
  assert.deepEqual(r.files['narration.mp3'],audio);assert.equal(JSON.parse(r.files['metadata.json']).alignmentStatus,'unavailable');
});
