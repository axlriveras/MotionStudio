import test from 'node:test';
import assert from 'node:assert/strict';
import {alignmentToWords,whisperToWords,generateVoice,transcribe,generateSfx} from './audio-providers.mjs';
const alignment={characters:['H','i',' ','!'],character_start_times_seconds:[0,.1,.2,.3],character_end_times_seconds:[.1,.2,.3,.4]};
test('agrupa tiempos de caracteres',()=>assert.deepEqual(alignmentToWords(alignment),[{text:'Hi',startMs:0,endMs:200},{text:'!',startMs:300,endMs:400}]));
test('rechaza alineación inválida',()=>assert.throws(()=>alignmentToWords({characters:['a']})));
test('convierte palabras de Whisper',()=>assert.deepEqual(whisperToWords({words:[{word:' hola',start:.2,end:.5}]}),[{text:'hola',startMs:200,endMs:500}]));
test('voz: contrato simulado sin solicitud real',async()=>{const r=await generateVoice({text:'Hi !',voiceId:'test',key:'mock'},async(url,opts)=>{
  assert.match(url,/with-timestamps/);assert.equal(opts.headers['xi-api-key'],'mock');
  return new Response(JSON.stringify({audio_base64:'YWJj',alignment}));});
  assert.equal(r.audio.toString(),'abc');assert.equal(r.words.length,2);
});
test('transcripción: contrato simulado con tiempo de palabra',async()=>{const r=await transcribe({audio:Buffer.from('abc'),filename:'sample.mp3',key:'mock'},async(url,opts)=>{
  assert.match(url,/audio\/transcriptions/);assert.equal(opts.body.get('model'),'whisper-1');assert.equal(opts.body.get('timestamp_granularities[]'),'word');
  return new Response(JSON.stringify({words:[{word:'hola',start:0,end:.4}]}));});assert.equal(r[0].endMs,400);});
test('SFX: contrato simulado',async()=>{const r=await generateSfx({text:'click',duration:1,key:'mock'},async(url,opts)=>{assert.match(url,/sound-generation/);assert.equal(JSON.parse(opts.body).duration_seconds,1);return new Response(Buffer.from('abc'));});assert.equal(r.toString(),'abc');});
test('HTTP fallido no se reintenta',async()=>{let n=0;await assert.rejects(generateSfx({text:'click',duration:1,key:'mock'},async()=>{n++;return new Response(null,{status:429});}),/429/);assert.equal(n,1);});
