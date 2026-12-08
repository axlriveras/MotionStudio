import {mkdirSync,writeFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';
const target=resolve('public/brands/axl-rivera/projects/panem-sistema-de-poder/audio/v9-home-ambience.wav'),sr=48000,n=Math.round(sr*309/30),b=Buffer.alloc(44+n*2);let seed=1927,lo=0,mid=0;
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};
b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
for(let i=0;i<n;i++){const t=i/sr,r=rnd();lo=.997*lo+.003*r;mid=.962*mid+.038*r;let y=.48*lo+.10*mid+.014*Math.sin(t*2*Math.PI*50)*(t<7.7||t>9.0?1:.12);for(const at of [7.36,8.66,9.67]){const d=t-at;if(d>=0&&d<.2)y+=.03*Math.exp(-d*24)*Math.sin(d*2*Math.PI*147);}y*=Math.min(1,t/.25,(n-i)/sr/.36);b.writeInt16LE(Math.round(Math.max(-.9,Math.min(.9,y))*32767),44+i*2);}
mkdirSync(dirname(target),{recursive:true});writeFileSync(target,b);console.log('Original room tone',n,'samples');
