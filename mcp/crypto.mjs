const te = new TextEncoder(), td = new TextDecoder();
export const validId = v => typeof v === 'string' && /^[A-Za-z0-9_-]{10,150}$/.test(v);
export const validSha = v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
export const validJob = v => typeof v === 'string' && /^[a-f0-9-]{36}$/.test(v);
function b64(bytes) { let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''); }
function bytes(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) throw Error('Invalid envelope');
  return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0));
}
async function key(secret) {
  const raw = bytes(secret);
  if (raw.length !== 32) throw Error('A 256-bit bridge key is required');
  return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
}
const aad = purpose => te.encode('MotionStudio:v1:'+purpose);
export async function seal(data,secret,purpose) {
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(purpose)},await key(secret),te.encode(JSON.stringify(data)));
  return b64(iv)+'.'+b64(new Uint8Array(encrypted));
}
export async function openEnvelope(value,secret,purpose) {
  if (typeof value !== 'string' || value.length>800000) throw Error('Invalid envelope');
  const parts=value.split('.');if(parts.length!==2)throw Error('Invalid envelope');
  const iv=bytes(parts[0]);if(iv.length!==12)throw Error('Invalid envelope');
  return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(purpose)},await key(secret),bytes(parts[1]))));
}
export function validateJob(j,id,now=Date.now()) {
  if(j?.version!==1||!validJob(id)||j.id!==id||!validId(j.fileId)||!validSha(j.sha)||! /^[a-z]{2,3}$/.test(j.language)||j.authorized!==true||j.topUpOff!==true||!Number.isSafeInteger(j.expires)||j.expires<now||j.expires>now+20*60*1000)throw Error('Invalid or expired authorization');
  return j;
}
export function validateResult(r) {
  if(r?.version!==1||!validJob(r.id)||!validSha(r.sha)||!Number.isSafeInteger(r.runId)||r.runId<=0||r.model!=='scribe_v3'||!Array.isArray(r.words)||!r.words.length||r.words.length>4000)throw Error('Invalid result');
  let last=-1;
  for(const w of r.words){if(typeof w.text!=='string'||!w.text.trim()||w.text.length>256||!Number.isSafeInteger(w.startMs)||!Number.isSafeInteger(w.endMs)||w.startMs<0||w.startMs<last||w.endMs<=w.startMs||w.endMs>120500)throw Error('Invalid word timing');last=w.startMs;}
  return r;
}
export function validateMedia(meta,folder,sha) {
  const size=Number(meta?.size);
  if(!validId(folder)||meta?.trashed!==false||!Array.isArray(meta.parents)||!meta.parents.includes(folder)||! /^(audio|video)\//.test(meta.mimeType||'')||meta.capabilities?.canDownload!==true||!Number.isSafeInteger(size)||size<=0||size>25*1024*1024||(meta.sha256Checksum&&meta.sha256Checksum!==sha))throw Error('File outside permitted folder, changed, or unsupported');
  return size;
}
