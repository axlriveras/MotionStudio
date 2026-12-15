import {createCipheriv, createDecipheriv, createPublicKey, publicEncrypt, privateDecrypt, randomBytes, constants} from 'node:crypto';

const MAX_BYTES = 25 * 1024 * 1024;
const MODELS = new Set(['scribe_v2', 'scribe_v3']);
const AAD = Buffer.from('MotionStudio:Scribe:1');

export function scribeToWords(data) {
  if (!Array.isArray(data?.words)) throw Error('Scribe no devolvio tiempos de palabra.');
  const result = [];
  for (const w of data.words) {
    if (w?.type === 'spacing' || w?.type === 'audio_event') continue;
    if (w?.type !== 'word' || typeof w.text !== 'string' || !w.text.trim() || !Number.isFinite(w.start) || !Number.isFinite(w.end) || w.start < 0 || w.end <= w.start) throw Error('Marca de Scribe invalida.');
    const startMs = Math.round(w.start * 1000), endMs = Math.max(startMs + 1, Math.round(w.end * 1000));
    if (result.length && startMs < result.at(-1).startMs) throw Error('Marcas de Scribe desordenadas.');
    result.push({text: w.text.trim(), startMs, endMs});
  }
  if (!result.length) throw Error('Scribe no detecto palabras con tiempos.');
  return result;
}

export async function transcribeScribe({audio, filename, key, language = 'es', model = 'scribe_v3'}, fetcher = fetch) {
  if (!key || !Buffer.isBuffer(audio) || !audio.length || audio.length > MAX_BYTES || !filename || !MODELS.has(model) || !/^[a-z]{2,3}$/.test(language)) throw Error('Entrada, credencial, idioma o modelo invalido. Limite 25 MiB.');
  const form = new FormData();
  form.append('file', new Blob([audio]), filename);
  form.append('model_id', model);
  form.append('language_code', language);
  form.append('timestamps_granularity', 'word');
  form.append('tag_audio_events', 'false');
  form.append('diarize', 'false');
  form.append('use_multi_channel', 'false');
  const response = await fetcher('https://api.elevenlabs.io/v1/speech-to-text', {method:'POST', headers:{'xi-api-key':key}, body:form, redirect:'error', signal:AbortSignal.timeout(180000)});
  if (!response.ok) throw Error('ElevenLabs HTTP '+response.status+'; no se reintenta automaticamente.');
  return scribeToWords(await response.json());
}

export function validateRecipient(pem) {
  const key = createPublicKey(pem);
  if (key.asymmetricKeyType !== 'rsa' || (key.asymmetricKeyDetails?.modulusLength ?? 0) < 2048) throw Error('Se requiere una clave publica RSA de 2048 bits o mas.');
  return key;
}

export function encryptTranscript(words, publicKey) {
  const key = randomBytes(32), iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(words), 'utf8'), cipher.final()]);
  const encryptedKey = publicEncrypt({key:publicKey, padding:constants.RSA_PKCS1_OAEP_PADDING, oaepHash:'sha256'}, key);
  return {version:1, algorithm:'RSA-OAEP-SHA256+A256GCM', key:encryptedKey.toString('base64'), iv:iv.toString('base64'), tag:cipher.getAuthTag().toString('base64'), ciphertext:ciphertext.toString('base64')};
}

export function decryptTranscript(envelope, privateKey) {
  if (envelope?.version !== 1 || envelope.algorithm !== 'RSA-OAEP-SHA256+A256GCM') throw Error('Formato cifrado no admitido.');
  const key = privateDecrypt({key:privateKey,padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},Buffer.from(envelope.key,'base64'));
  const decipher = createDecipheriv('aes-256-gcm',key,Buffer.from(envelope.iv,'base64'));
  decipher.setAAD(AAD);
  decipher.setAuthTag(Buffer.from(envelope.tag,'base64'));
  return JSON.parse(Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext,'base64')),decipher.final()]).toString('utf8'));
}

// Refuse a chargeable request unless the subscription response proves a sufficient reserve
// and legacy usage-based billing is disabled. The operator must separately verify Auto Top Up.
export function validateSubscription(data, reserve=1000) {
  if (!Number.isSafeInteger(reserve) || reserve<1000 || data?.status!=='active' || !Number.isSafeInteger(data.character_count) || !Number.isSafeInteger(data.character_limit) || data.character_count<0 || data.character_limit<0 || data.max_credit_limit_extension!==0 || data.character_limit-data.character_count<reserve) throw Error('No se pudo verificar saldo suficiente y ausencia de excedentes. No se autoriza la transcripcion.');
  return {remaining:data.character_limit-data.character_count};
}
export async function checkSubscription(key,fetcher=fetch) {
  if (!key) throw Error('Falta ELEVENLABS_API_KEY.');
  const r=await fetcher('https://api.elevenlabs.io/v1/user/subscription',{headers:{'xi-api-key':key},redirect:'error',signal:AbortSignal.timeout(15000)});
  if (!r.ok) throw Error('No se pudo consultar la suscripcion (HTTP '+r.status+').');
  return validateSubscription(await r.json());
}
