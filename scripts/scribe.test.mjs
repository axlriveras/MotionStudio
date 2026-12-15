import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {scribeToWords,transcribeScribe,validateRecipient,encryptTranscript,decryptTranscript} from './scribe.mjs';
const data={text:'Hola mundo',words:[{text:'Hola',type:'word',start:0,end:.3},{text:' ',type:'spacing'},{text:'(risas)',type:'audio_event'},{text:'mundo',type:'word',start:.4,end:.8}]};
const expected=[{text:'Hola',startMs:0,endMs:300},{text:'mundo',startMs:400,endMs:800}];
test('convierte marcas y omite espacios y eventos',()=>assert.deepEqual(scribeToWords(data),expected));
test('rechaza tiempos invalidos y ausentes',()=>{for(const words of [[],[{text:'a',type:'word',start:1,end:0}],[{text:'a',type:'word',start:1,end:2},{text:'b',type:'word',start:0,end:1}]])assert.throws(()=>scribeToWords({words}));});
test('contrato Scribe en espanol con tiempos y sin complementos',async()=>{const got=await transcribeScribe({audio:Buffer.from('audio'),filename:'a.wav',key:'mock'},async(url,opts)=>{assert.equal(url,'https://api.elevenlabs.io/v1/speech-to-text');assert.equal(opts.headers['xi-api-key'],'mock');assert.equal(opts.body.get('language_code'),'es');assert.equal(opts.body.get('model_id'),'scribe_v3');assert.equal(opts.body.get('timestamps_granularity'),'word');assert.equal(opts.body.get('use_multi_channel'),'false');assert.equal(opts.body.get('tag_audio_events'),'false');assert.equal(opts.body.get('diarize'),'false');assert.ok(opts.body.get('file'));return Response.json(data);});assert.deepEqual(got,expected);});
test('rechaza entradas antes de una llamada',async()=>{let calls=0;await assert.rejects(transcribeScribe({audio:Buffer.alloc(0),filename:'x.wav',key:'mock'},()=>{calls++;}));assert.equal(calls,0);});
test('HTTP fallido no se reintenta',async()=>{let calls=0;await assert.rejects(transcribeScribe({audio:Buffer.from('a'),filename:'x.wav',key:'mock'},()=>{calls++;return new Response(null,{status:429});}),/429/);assert.equal(calls,1);});
test('resultado cifrado recuperable y autenticado',()=>{const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});const recipient=validateRecipient(publicKey.export({type:'spki',format:'pem'}));const envelope=encryptTranscript(expected,recipient);assert.ok(!JSON.stringify(envelope).includes('Hola'));assert.deepEqual(decryptTranscript(envelope,privateKey),expected);assert.throws(()=>decryptTranscript({...envelope,tag:Buffer.alloc(16).toString('base64')},privateKey));});
import {validateSubscription,checkSubscription} from './scribe.mjs';
const subscription={status:'active',character_limit:10000,character_count:1000,max_credit_limit_extension:0};
test('solo saldo suficiente y excedentes desactivados',()=>{assert.equal(validateSubscription(subscription).remaining,9000);for(const patch of [{max_credit_limit_extension:1},{max_credit_limit_extension:'unlimited'},{max_credit_limit_extension:undefined},{status:'past_due'},{character_count:9500},{character_count:-1}])assert.throws(()=>validateSubscription({...subscription,...patch}));});
test('consulta solo lectura, falla cerrada ante 403',async()=>{let calls=0;await assert.rejects(checkSubscription('mock',async(url,opts)=>{calls++;assert.equal(url,'https://api.elevenlabs.io/v1/user/subscription');assert.equal(opts.headers['xi-api-key'],'mock');return new Response(null,{status:403});}),/403/);assert.equal(calls,1);assert.equal((await checkSubscription('mock',async()=>Response.json(subscription))).remaining,9000);});

import {parseScribeSource} from './scribe.mjs';
test('solicitud secreta compacta y clave publica en una sola linea',()=>{
 const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
 const der=publicKey.export({type:'spki',format:'der'}).toString('base64');
 const request={version:1,audioBase64:Buffer.from('audio').toString('base64'),sourceSha256:'a'.repeat(64),recipientPublicKey:der};
 const env={SCRIBE_REQUEST_JSON:JSON.stringify(request)};
 const got=parseScribeSource(env);
 assert.equal(got.encoded,request.audioBase64);assert.equal(got.sha,request.sourceSha256);
 assert.deepEqual(decryptTranscript(encryptTranscript(expected,got.recipient),privateKey),expected);
 assert.equal(parseScribeSource({SCRIBE_AUDIO_B64:request.audioBase64,SCRIBE_SOURCE_SHA256:request.sourceSha256,SCRIBE_RECIPIENT_PUBLIC_KEY:der}).sha,got.sha);
 for(const patch of [{SCRIBE_AUDIO_B64:request.audioBase64},{SCRIBE_SOURCE_SHA256:request.sourceSha256},{SCRIBE_REQUEST_JSON:'invalid'},{SCRIBE_REQUEST_JSON:JSON.stringify({...request,audioBase64:'!'})},{SCRIBE_REQUEST_JSON:JSON.stringify({...request,sourceSha256:'x'})},{SCRIBE_REQUEST_JSON:JSON.stringify({...request,recipientPublicKey:'invalid'})}])assert.throws(()=>parseScribeSource({...env,...patch}));
});
